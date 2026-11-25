import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { careerRoleSchema, parseJsonBody, slugify } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { sanitizeRichHtml } from '@/lib/sanitize-html';
import { notifyAdminsOfPublishedContent } from '@/lib/notifications';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const parsed = await parseJsonBody(request, careerRoleSchema);
  if (parsed.error) return parsed.error;

  const existing = await prisma.careerRole.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'Career role not found.' }, { status: 404 });
  }

  const data = parsed.data;
  const desiredSlug = data.slug && data.slug.length > 0 ? slugify(data.slug) : existing.slug;
  if (desiredSlug !== existing.slug) {
    const clash = await prisma.careerRole.findUnique({ where: { slug: desiredSlug } });
    if (clash) {
      return NextResponse.json({ error: 'Slug already belongs to another role.' }, { status: 409 });
    }
  }

  const updated = await prisma.careerRole.update({
    where: { id },
    data: {
      slug: desiredSlug,
      title: data.title.toUpperCase(),
      displayName: data.displayName,
      team: data.team,
      locationType: data.locationType,
      summary: sanitizeRichHtml(data.summary),
      deliverablesJson: JSON.stringify(data.deliverables),
      isActive: data.isActive,
      sortOrder: data.sortOrder,
    },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'CAREER_ROLE_UPDATED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Updated career role "${updated.displayName}"`,
  });

  if (updated.isActive) {
    void notifyAdminsOfPublishedContent({
      actorId: auth.admin.id,
      actorName: auth.admin.fullName,
      contentType: 'Career Role',
      title: updated.displayName,
      publicPath: '/careers',
    });
  }

  return NextResponse.json({ item: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.careerRole.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'Career role not found.' }, { status: 404 });
  }

  await prisma.careerRole.update({
    where: { id },
    data: { deletedAt: new Date(), deletedBy: auth.admin.email },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'CAREER_ROLE_SOFT_DELETED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Soft-deleted career role "${existing.displayName}"`,
  });

  return NextResponse.json({ ok: true });
}

