import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { demoCarouselSlideSchema, parseJsonBody, slugify } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { notifyAdminsOfPublishedContent } from '@/lib/notifications';
import { DEFAULT_DEMO_SLIDES } from '@/data/demoHub';

export async function GET() {
  const auth = await requireAdmin();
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

  try {
    const total = await prisma.demoCarouselSlide.count();
    if (total === 0) {
      await prisma.demoCarouselSlide.createMany({
        data: DEFAULT_DEMO_SLIDES.map((s) => ({
          slug: s.slug,
          eyebrow: s.eyebrow ?? null,
          title: s.title,
          description: s.description,
          ctaLabel: s.ctaLabel,
          actionType: s.actionType,
          actionTarget: s.actionTarget ?? null,
          artworkSrc: s.artworkSrc,
          artworkAlt: s.artworkAlt,
          meshBgSrc: s.meshBgSrc ?? null,
          waveBgSrc: s.waveBgSrc ?? null,
          fullBleedArtwork: s.fullBleedArtwork,
          isPublished: s.isPublished,
          sortOrder: s.sortOrder,
        })),
      });
    }

    const items = await prisma.demoCarouselSlide.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });

    return NextResponse.json({ items });
  } catch (err) {
    console.error('[api/admin/demo-hub/slides GET] Error:', err);
    return NextResponse.json(
      { error: 'Failed to load Demo Hub slider items.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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

  const parsed = await parseJsonBody(request, demoCarouselSlideSchema);
  if (parsed.error) return parsed.error;

  const d = parsed.data;
  try {
    const baseSlug = slugify(d.slug || d.title) || 'demo-slide';
    let slug = baseSlug;
    const conflict = await prisma.demoCarouselSlide.findUnique({ where: { slug } });
    if (conflict) {
      slug = `${baseSlug}-${Date.now().toString(36)}`;
    }

    const created = await prisma.demoCarouselSlide.create({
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
      action: 'DEMO_SLIDE_CREATED',
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      details: `Created Demo Hub slider: "${created.title}" (${created.ctaLabel})`,
    });

    if (created.isPublished) {
      void notifyAdminsOfPublishedContent({
        actorId: auth.admin.id,
        actorName: auth.admin.fullName,
        contentType: 'Demo Hub Slider',
        title: created.title,
        publicPath: '/demo-hub',
      });
    }

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error('[api/admin/demo-hub/slides POST] Error:', err);
    return NextResponse.json(
      { error: 'Failed to create Demo Hub slider.' },
      { status: 500 }
    );
  }
}
