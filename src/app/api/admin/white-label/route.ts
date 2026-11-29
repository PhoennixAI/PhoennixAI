import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { parseJsonBody, slugify, whiteLabelSchema } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { notifyAdminsOfPublishedContent } from '@/lib/notifications';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const items = await prisma.whiteLabelTemplate.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  const parsed = await parseJsonBody(request, whiteLabelSchema);
  if (parsed.error) return parsed.error;

  const data = parsed.data;
  const rawSlug =
    data.slug && data.slug.length > 0 ? slugify(data.slug) : slugify(data.modalTitle);
  const existing = await prisma.whiteLabelTemplate.findUnique({ where: { slug: rawSlug } });
  const finalSlug = existing ? `${rawSlug}-${Date.now().toString(36).slice(-4)}` : rawSlug;

  const created = await prisma.whiteLabelTemplate.create({
    data: {
      slug: finalSlug,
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
    action: 'WHITE_LABEL_CREATED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Created white-label template "${created.modalTitle}"`,
  });

  if (created.isPublished) {
    void notifyAdminsOfPublishedContent({
      actorId: auth.admin.id,
      actorName: auth.admin.fullName,
      contentType: 'White-Label Kit',
      title: created.modalTitle,
      publicPath: '/solutions-hub/white-label-marketplace',
    });
  }

  return NextResponse.json({ item: created }, { status: 201 });
}

