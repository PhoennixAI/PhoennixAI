import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { caseStudySchema, parseJsonBody, slugify } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { sanitizeRichHtml } from '@/lib/sanitize-html';
import { notifyAdminsOfPublishedContent } from '@/lib/notifications';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const items = await prisma.caseStudy.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  const parsed = await parseJsonBody(request, caseStudySchema);
  if (parsed.error) return parsed.error;

  const data = parsed.data;
  const rawSlug =
    data.slug && data.slug.length > 0 ? slugify(data.slug) : slugify(data.clientName);
  const existing = await prisma.caseStudy.findUnique({ where: { slug: rawSlug } });
  const finalSlug = existing ? `${rawSlug}-${Date.now().toString(36).slice(-4)}` : rawSlug;

  const created = await prisma.caseStudy.create({
    data: {
      slug: finalSlug,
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
    action: 'CASE_STUDY_CREATED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Created case study "${created.clientName}"`,
  });

  if (created.isPublished) {
    void notifyAdminsOfPublishedContent({
      actorId: auth.admin.id,
      actorName: auth.admin.fullName,
      contentType: 'Case Study',
      title: `${created.clientName} — ${created.headline}`,
      publicPath: `/solutions-hub/case-studies/${created.slug}`,
    });
  }

  return NextResponse.json({ item: created }, { status: 201 });
}

