import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { caseStudySchema, parseJsonBody, slugify } from '@/lib/validation';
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
  const parsed = await parseJsonBody(request, caseStudySchema);
  if (parsed.error) return parsed.error;

  const existing = await prisma.caseStudy.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'Case study not found.' }, { status: 404 });
  }

  const data = parsed.data;
  const desiredSlug = data.slug && data.slug.length > 0 ? slugify(data.slug) : existing.slug;
  if (desiredSlug !== existing.slug) {
    const clash = await prisma.caseStudy.findUnique({ where: { slug: desiredSlug } });
    if (clash) {
      return NextResponse.json({ error: 'Slug already belongs to another case study.' }, { status: 409 });
    }
  }

  const updated = await prisma.caseStudy.update({
    where: { id },
    data: {
      slug: desiredSlug,
      clientName: data.clientName,
      metricHighlight: data.metricHighlight,
      infrastructureType: data.infrastructureType,
      headline: data.headline,
      dateLabel: data.dateLabel,
      summary: data.summary,
      techStackJson: JSON.stringify(data.techStack),
      bottleneck: sanitizeRichHtml(data.bottleneck),
      architecture: sanitizeRichHtml(data.architecture),
      financialImpact: sanitizeRichHtml(data.financialImpact),
      isPublished: data.isPublished,
      sortOrder: data.sortOrder,
    },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'CASE_STUDY_UPDATED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Updated case study "${updated.clientName}"`,
  });

  if (updated.isPublished) {
    void notifyAdminsOfPublishedContent({
      actorId: auth.admin.id,
      actorName: auth.admin.fullName,
      contentType: 'Case Study',
      title: `${updated.clientName} — ${updated.headline}`,
      publicPath: `/solutions-hub/case-studies/${updated.slug}`,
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
  const existing = await prisma.caseStudy.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'Case study not found.' }, { status: 404 });
  }

  await prisma.caseStudy.update({
    where: { id },
    data: { deletedAt: new Date(), deletedBy: auth.admin.email },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'CASE_STUDY_SOFT_DELETED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Soft-deleted case study "${existing.clientName}"`,
  });

  return NextResponse.json({ ok: true });
}

