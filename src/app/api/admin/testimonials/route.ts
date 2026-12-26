import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { parseJsonBody, slugify, testimonialSchema } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { notifyAdminsOfPublishedContent } from '@/lib/notifications';
import { DEFAULT_TESTIMONIALS } from '@/data/testimonials';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  if (!prisma.testimonial) {
    return NextResponse.json(
      {
        error:
          'Database client is out of date for Testimonial. Please restart the Next.js server.',
      },
      { status: 503 }
    );
  }

  try {
    const total = await prisma.testimonial.count();
    if (total === 0) {
      await prisma.testimonial.createMany({
        data: DEFAULT_TESTIMONIALS.map((t) => ({
          slug: t.slug,
          name: t.name,
          role: t.role,
          quote: t.quote,
          avatarUrl: t.avatarUrl,
          isPublished: t.isPublished,
          sortOrder: t.sortOrder,
        })),
      });
    }

    const items = await prisma.testimonial.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });

    return NextResponse.json({ items });
  } catch (err) {
    console.error('[api/admin/testimonials GET] Error:', err);
    return NextResponse.json(
      { error: 'Failed to load testimonials from database.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  if (!prisma.testimonial) {
    return NextResponse.json(
      {
        error:
          'Database client is out of date for Testimonial. Please restart the Next.js server.',
      },
      { status: 503 }
    );
  }

  const parsed = await parseJsonBody(request, testimonialSchema);
  if (parsed.error) return parsed.error;

  const d = parsed.data;
  try {
    const baseSlug = slugify(d.slug || d.name) || 'testimonial';
    let slug = baseSlug;
    const conflict = await prisma.testimonial.findUnique({ where: { slug } });
    if (conflict) {
      slug = `${baseSlug}-${Date.now().toString(36)}`;
    }

    const created = await prisma.testimonial.create({
      data: {
        slug,
        name: d.name,
        role: d.role,
        quote: d.quote,
        avatarUrl: d.avatarUrl,
        isPublished: d.isPublished,
        sortOrder: d.sortOrder,
      },
    });

    await logSecurityAudit({
      adminUserId: auth.admin.id,
      action: 'TESTIMONIAL_CREATED',
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      details: `Created testimonial: "${created.name}" (${created.role})`,
    });

    if (created.isPublished) {
      void notifyAdminsOfPublishedContent({
        actorId: auth.admin.id,
        actorName: auth.admin.fullName,
        contentType: 'Testimonial',
        title: `${created.name} — ${created.role}`,
        publicPath: '/#testimonials',
      });
    }

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error('[api/admin/testimonials POST] Error:', err);
    return NextResponse.json(
      { error: 'Failed to save testimonial to database.' },
      { status: 500 }
    );
  }
}
