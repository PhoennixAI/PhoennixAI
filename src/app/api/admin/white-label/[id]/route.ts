import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { parseJsonBody, slugify, whiteLabelSchema } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { notifyAdminsOfPublishedContent } from '@/lib/notifications';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const parsed = await parseJsonBody(request, whiteLabelSchema);
  if (parsed.error) return parsed.error;

  const existing = await prisma.whiteLabelTemplate.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'Template not found.' }, { status: 404 });
  }

  const data = parsed.data;
  const desiredSlug = data.slug && data.slug.length > 0 ? slugify(data.slug) : existing.slug;
  if (desiredSlug !== existing.slug) {
    const clash = await prisma.whiteLabelTemplate.findUnique({ where: { slug: desiredSlug } });
    if (clash) {
      return NextResponse.json({ error: 'Slug already belongs to another template.' }, { status: 409 });
    }
  }

  const updated = await prisma.whiteLabelTemplate.update({
    where: { id },
    data: {
      slug: desiredSlug,
      title: data.title.toUpperCase(),
      modalTitle: data.modalTitle,
      description: data.description,
      tagsJson: JSON.stringify(data.tags),
      iconKey: data.iconKey,
      isPublished: data.isPublished,
      sortOrder: data.sortOrder,
    },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'WHITE_LABEL_UPDATED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Updated white-label template "${updated.modalTitle}"`,
  });

  if (updated.isPublished) {
    void notifyAdminsOfPublishedContent({
      actorId: auth.admin.id,
      actorName: auth.admin.fullName,
      contentType: 'White-Label Kit',
      title: updated.modalTitle,
      publicPath: '/solutions-hub/white-label-marketplace',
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
  const existing = await prisma.whiteLabelTemplate.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'Template not found.' }, { status: 404 });
  }

  await prisma.whiteLabelTemplate.update({
    where: { id },
    data: { deletedAt: new Date(), deletedBy: auth.admin.email },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'WHITE_LABEL_SOFT_DELETED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Soft-deleted white-label template "${existing.modalTitle}"`,
  });

  return NextResponse.json({ ok: true });
}

