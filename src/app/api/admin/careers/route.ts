import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { careerRoleSchema, parseJsonBody, slugify } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { sanitizeRichHtml } from '@/lib/sanitize-html';
import { notifyAdminsOfPublishedContent } from '@/lib/notifications';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const [roles, careerSubmissions] = await Promise.all([
    prisma.careerRole.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    }),
    prisma.inboundSubmission.findMany({
      where: { type: 'CAREER', deletedAt: null },
      select: { summary: true, payloadJson: true },
    }),
  ]);

  const items = roles.map((role) => {
    const count = careerSubmissions.filter((sub) => {
      const target = `${sub.summary ?? ''} ${sub.payloadJson}`.toLowerCase();
      return (
        target.includes(role.displayName.toLowerCase()) ||
        target.includes(role.title.toLowerCase())
      );
    }).length;
    return { ...role, applicantCount: count };
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  const parsed = await parseJsonBody(request, careerRoleSchema);
  if (parsed.error) return parsed.error;

  const data = parsed.data;
  const rawSlug =
    data.slug && data.slug.length > 0 ? slugify(data.slug) : slugify(data.displayName);
  const existing = await prisma.careerRole.findUnique({ where: { slug: rawSlug } });
  const finalSlug = existing ? `${rawSlug}-${Date.now().toString(36).slice(-4)}` : rawSlug;

  const created = await prisma.careerRole.create({
    data: {
      slug: finalSlug,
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
    action: 'CAREER_ROLE_CREATED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Created career role "${created.displayName}"`,
  });

  if (created.isActive) {
    void notifyAdminsOfPublishedContent({
      actorId: auth.admin.id,
      actorName: auth.admin.fullName,
      contentType: 'Career Role',
      title: created.displayName,
      publicPath: '/careers',
    });
  }

  return NextResponse.json({ item: { ...created, applicantCount: 0 } }, { status: 201 });
}

