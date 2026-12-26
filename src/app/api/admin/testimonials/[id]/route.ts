import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { parseJsonBody, slugify, testimonialSchema } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { notifyAdminsOfPublishedContent } from '@/lib/notifications';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  const parsed = await parseJsonBody(request, testimonialSchema);
  if (parsed.error) return parsed.error;

  const d = parsed.data;
  try {
    const existing = await prisma.testimonial.findUnique({ where: { id } });
    if (!existing || existing.deletedAt !== null) {
      return NextResponse.json({ error: 'Testimonial not found.' }, { status: 404 });
    }

    let slug = existing.slug;
    if (d.slug && d.slug !== existing.slug) {
      const candidate = slugify(d.slug) || existing.slug;
      const conflict = await prisma.testimonial.findFirst({
        where: { slug: candidate, id: { not: id } },
      });
      if (!conflict) {
        slug = candidate;
      }
    }

    const updated = await prisma.testimonial.update({
      where: { id },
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
      action: 'TESTIMONIAL_UPDATED',
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      details: `Updated testimonial: "${updated.name}" (${updated.role})`,
    });

    if (updated.isPublished) {
      void notifyAdminsOfPublishedContent({
        actorId: auth.admin.id,
        actorName: auth.admin.fullName,
        contentType: 'Testimonial',
        title: `${updated.name} — ${updated.role}`,
        publicPath: '/#testimonials',
      });
    }

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error('[api/admin/testimonials PUT] Error:', err);
    return NextResponse.json(
      { error: 'Failed to update testimonial.' },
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

  if (!prisma.testimonial) {
    return NextResponse.json(
      {
        error:
          'Database client is out of date for Testimonial. Please restart the Next.js server.',
      },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  try {
    const existing = await prisma.testimonial.findUnique({ where: { id } });
    if (!existing || existing.deletedAt !== null) {
      return NextResponse.json({ error: 'Testimonial not found.' }, { status: 404 });
    }

    await prisma.testimonial.update({
      where: { id },
      data: { deletedAt: new Date(), deletedBy: auth.admin.email },
    });

    await logSecurityAudit({
      adminUserId: auth.admin.id,
      action: 'TESTIMONIAL_SOFT_DELETED',
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      details: `Soft-deleted testimonial: "${existing.name}"`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[api/admin/testimonials DELETE] Error:', err);
    return NextResponse.json(
      { error: 'Failed to delete testimonial.' },
      { status: 500 }
    );
  }
}
