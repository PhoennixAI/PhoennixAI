import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { demoCarouselSlideSchema, parseJsonBody, slugify } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { notifyAdminsOfPublishedContent } from '@/lib/notifications';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  if (!prisma.demoCarouselSlide) {
    return NextResponse.json(
      {
        error:
          'Database client is out of date for DemoCarouselSlide. Please restart the Next.js server.',
      },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const parsed = await parseJsonBody(request, demoCarouselSlideSchema);
  if (parsed.error) return parsed.error;

  const d = parsed.data;
  try {
    const existing = await prisma.demoCarouselSlide.findUnique({ where: { id } });
    if (!existing || existing.deletedAt !== null) {
      return NextResponse.json({ error: 'Demo Hub slider not found.' }, { status: 404 });
    }

    let slug = existing.slug;
    if (d.slug && d.slug !== existing.slug) {
      const candidate = slugify(d.slug) || existing.slug;
      const conflict = await prisma.demoCarouselSlide.findFirst({
        where: { slug: candidate, id: { not: id } },
      });
      if (!conflict) {
        slug = candidate;
      }
    }

    const updated = await prisma.demoCarouselSlide.update({
      where: { id },
      data: {
        slug,
        eyebrow: d.eyebrow ?? null,
        title: d.title,
        description: d.description,
        ctaLabel: d.ctaLabel,
        actionType: d.actionType,
        actionTarget: d.actionTarget ?? null,
        artworkSrc: d.artworkSrc,
        artworkAlt: d.artworkAlt || d.title,
        meshBgSrc: d.meshBgSrc ?? null,
        waveBgSrc: d.waveBgSrc ?? null,
        fullBleedArtwork: d.fullBleedArtwork,
        isPublished: d.isPublished,
        sortOrder: d.sortOrder,
      },
    });

    await logSecurityAudit({
      adminUserId: auth.admin.id,
      action: 'DEMO_SLIDE_UPDATED',
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      details: `Updated Demo Hub slider: "${updated.title}"`,
    });

    if (updated.isPublished) {
      void notifyAdminsOfPublishedContent({
        actorId: auth.admin.id,
        actorName: auth.admin.fullName,
        contentType: 'Demo Hub Slider',
        title: updated.title,
        publicPath: '/demo-hub',
      });
    }

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error('[api/admin/demo-hub/slides PUT] Error:', err);
    return NextResponse.json(
      { error: 'Failed to update Demo Hub slider.' },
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

  if (!prisma.demoCarouselSlide) {
    return NextResponse.json(
      {
        error:
          'Database client is out of date for DemoCarouselSlide. Please restart the Next.js server.',
      },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  try {
    const existing = await prisma.demoCarouselSlide.findUnique({ where: { id } });
    if (!existing || existing.deletedAt !== null) {
      return NextResponse.json({ error: 'Demo Hub slider not found.' }, { status: 404 });
    }

    await prisma.demoCarouselSlide.update({
      where: { id },
      data: { deletedAt: new Date(), deletedBy: auth.admin.email },
    });

    await logSecurityAudit({
      adminUserId: auth.admin.id,
      action: 'DEMO_SLIDE_SOFT_DELETED',
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      details: `Soft-deleted Demo Hub slider: "${existing.title}"`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[api/admin/demo-hub/slides DELETE] Error:', err);
    return NextResponse.json(
      { error: 'Failed to delete Demo Hub slider.' },
      { status: 500 }
    );
  }
}
