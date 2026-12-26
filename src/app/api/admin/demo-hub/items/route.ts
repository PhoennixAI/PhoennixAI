import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { demoHubItemSchema, parseJsonBody, slugify } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { notifyAdminsOfPublishedContent } from '@/lib/notifications';
import { DEFAULT_DEMO_CATALOG_ITEMS } from '@/data/demoHub';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  if (!prisma.demoHubItem) {
    return NextResponse.json(
      {
        error:
          'Database client is out of date for DemoHubItem. Please restart the Next.js server.',
      },
      { status: 503 }
    );
  }

  try {
    const total = await prisma.demoHubItem.count();
    if (total === 0) {
      await prisma.demoHubItem.createMany({
        data: DEFAULT_DEMO_CATALOG_ITEMS.map((item) => ({
          slug: item.slug,
          title: item.title,
          description: item.description,
          imageUrl: item.imageUrl ?? null,
          badge: item.badge ?? null,
          badgeVariant: item.badgeVariant,
          categoriesJson: JSON.stringify(item.categories),
          primaryLabel: item.primaryAction.label,
          primaryHref: item.primaryAction.href ?? null,
          primaryTopic: item.primaryAction.connectTopic ?? null,
          secondaryLabel: item.secondaryAction?.label ?? null,
          secondaryHref: item.secondaryAction?.href ?? null,
          secondaryTopic: item.secondaryAction?.connectTopic ?? null,
          isPublished: item.isPublished,
          sortOrder: item.sortOrder,
        })),
      });
    }

    const items = await prisma.demoHubItem.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });

    return NextResponse.json({ items });
  } catch (err) {
    console.error('[api/admin/demo-hub/items GET] Error:', err);
    return NextResponse.json(
      { error: 'Failed to load Demo Hub catalog items.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  if (!prisma.demoHubItem) {
    return NextResponse.json(
      {
        error:
          'Database client is out of date for DemoHubItem. Please restart the Next.js server.',
      },
      { status: 503 }
    );
  }

  const parsed = await parseJsonBody(request, demoHubItemSchema);
  if (parsed.error) return parsed.error;

  const d = parsed.data;
  try {
    const baseSlug = slugify(d.slug || d.title) || 'demo-item';
    let slug = baseSlug;
    const conflict = await prisma.demoHubItem.findUnique({ where: { slug } });
    if (conflict) {
      slug = `${baseSlug}-${Date.now().toString(36)}`;
    }

    const created = await prisma.demoHubItem.create({
      data: {
        slug,
        title: d.title,
        description: d.description,
        imageUrl: d.imageUrl ?? null,
        badge: d.badge ?? null,
        badgeVariant: d.badgeVariant,
        categoriesJson: JSON.stringify(d.categories),
        primaryLabel: d.primaryLabel,
        primaryHref: d.primaryHref ?? null,
        primaryTopic: d.primaryTopic ?? null,
        secondaryLabel: d.secondaryLabel ?? null,
        secondaryHref: d.secondaryHref ?? null,
        secondaryTopic: d.secondaryTopic ?? null,
        isPublished: d.isPublished,
        sortOrder: d.sortOrder,
      },
    });

    await logSecurityAudit({
      adminUserId: auth.admin.id,
      action: 'DEMO_ITEM_CREATED',
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      details: `Created Demo Hub product: "${created.title}"`,
    });

    if (created.isPublished) {
      void notifyAdminsOfPublishedContent({
        actorId: auth.admin.id,
        actorName: auth.admin.fullName,
        contentType: 'Demo Hub Product',
        title: created.title,
        publicPath: '/demo-hub',
      });
    }

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error('[api/admin/demo-hub/items POST] Error:', err);
    return NextResponse.json(
      { error: 'Failed to create Demo Hub product.' },
      { status: 500 }
    );
  }
}
