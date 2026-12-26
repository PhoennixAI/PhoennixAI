import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { demoHubItemSchema, parseJsonBody, slugify } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { notifyAdminsOfPublishedContent } from '@/lib/notifications';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  const parsed = await parseJsonBody(request, demoHubItemSchema);
  if (parsed.error) return parsed.error;

  const d = parsed.data;
  try {
    const existing = await prisma.demoHubItem.findUnique({ where: { id } });
    if (!existing || existing.deletedAt !== null) {
      return NextResponse.json({ error: 'Demo Hub product not found.' }, { status: 404 });
    }

    let slug = existing.slug;
    if (d.slug && d.slug !== existing.slug) {
      const candidate = slugify(d.slug) || existing.slug;
      const conflict = await prisma.demoHubItem.findFirst({
        where: { slug: candidate, id: { not: id } },
      });
      if (!conflict) {
        slug = candidate;
      }
    }

    const updated = await prisma.demoHubItem.update({
      where: { id },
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
      action: 'DEMO_ITEM_UPDATED',
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      details: `Updated Demo Hub product: "${updated.title}"`,
    });

    if (updated.isPublished) {
      void notifyAdminsOfPublishedContent({
        actorId: auth.admin.id,
        actorName: auth.admin.fullName,
        contentType: 'Demo Hub Product',
        title: updated.title,
        publicPath: '/demo-hub',
      });
    }

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error('[api/admin/demo-hub/items PUT] Error:', err);
    return NextResponse.json(
      { error: 'Failed to update Demo Hub product.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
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

  const { id } = await context.params;
  try {
    const existing = await prisma.demoHubItem.findUnique({ where: { id } });
    if (!existing || existing.deletedAt !== null) {
      return NextResponse.json({ error: 'Demo Hub product not found.' }, { status: 404 });
    }

    await prisma.demoHubItem.update({
      where: { id },
      data: { deletedAt: new Date(), deletedBy: auth.admin.email },
    });

    await logSecurityAudit({
      adminUserId: auth.admin.id,
      action: 'DEMO_ITEM_SOFT_DELETED',
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      details: `Soft-deleted Demo Hub product: "${existing.title}"`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[api/admin/demo-hub/items DELETE] Error:', err);
    return NextResponse.json(
      { error: 'Failed to delete Demo Hub product.' },
      { status: 500 }
    );
  }
}
