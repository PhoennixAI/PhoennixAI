import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { blogPostSchema, parseJsonBody, slugify } from '@/lib/validation';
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
  const parsed = await parseJsonBody(request, blogPostSchema);
  if (parsed.error) return parsed.error;

  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'Article not found.' }, { status: 404 });
  }

  const data = parsed.data;
  const desiredSlug = data.slug && data.slug.length > 0 ? slugify(data.slug) : existing.slug;
  if (desiredSlug !== existing.slug) {
    const clash = await prisma.blogPost.findUnique({ where: { slug: desiredSlug } });
    if (clash) {
      return NextResponse.json({ error: 'Slug already belongs to another article.' }, { status: 409 });
    }
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (data.isFeatured) {
      await tx.blogPost.updateMany({
        where: { isFeatured: true, NOT: { id } },
        data: { isFeatured: false },
      });
    }
    return tx.blogPost.update({
      where: { id },
      data: {
        slug: desiredSlug,
        title: data.title,
        excerpt: data.excerpt,
        categoryLabel: data.categoryLabel,
        filterKey: data.filterKey,
        readTime: data.readTime,
        author: data.author,
        dateLabel: data.dateLabel,
        featuredImage: data.featuredImage || null,
        imagePosition: data.imagePosition || null,
        sectionsJson: JSON.stringify(
          data.sections.map((sec) => ({
            heading: sec.heading,
            body: sanitizeRichHtml(sec.body),
          }))
        ),
        isFeatured: data.isFeatured,
        isPublished: data.isPublished,
      },
    });
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'BLOG_POST_UPDATED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Updated article "${updated.title}"`,
  });

  if (updated.isPublished) {
    void notifyAdminsOfPublishedContent({
      actorId: auth.admin.id,
      actorName: auth.admin.fullName,
      contentType: 'Blog Article',
      title: updated.title,
      publicPath: '/blog',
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
  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'Article not found.' }, { status: 404 });
  }

  await prisma.blogPost.update({
    where: { id },
    data: {
      deletedAt: new Date(),
      deletedBy: auth.admin.email,
      isFeatured: false,
    },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'BLOG_POST_SOFT_DELETED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Soft-deleted article "${existing.title}"`,
  });

  return NextResponse.json({ ok: true });
}

