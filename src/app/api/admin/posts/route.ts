import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { blogPostSchema, parseJsonBody, slugify } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { sanitizeRichHtml } from '@/lib/sanitize-html';
import { notifyAdminsOfPublishedContent } from '@/lib/notifications';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const items = await prisma.blogPost.findMany({
    where: { deletedAt: null },
    orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }],
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  const parsed = await parseJsonBody(request, blogPostSchema);
  if (parsed.error) return parsed.error;

  const data = parsed.data;
  const rawSlug = data.slug && data.slug.length > 0 ? slugify(data.slug) : slugify(data.title);
  if (!rawSlug) {
    return NextResponse.json({ error: 'Valid slug could not be derived from title.' }, { status: 400 });
  }

  const existing = await prisma.blogPost.findUnique({ where: { slug: rawSlug } });
  const finalSlug = existing ? `${rawSlug}-${Date.now().toString(36).slice(-4)}` : rawSlug;

  const created = await prisma.$transaction(async (tx) => {
    if (data.isFeatured) {
      await tx.blogPost.updateMany({ where: { isFeatured: true }, data: { isFeatured: false } });
    }
    return tx.blogPost.create({
      data: {
        slug: finalSlug,
        title: data.title,
        excerpt: data.excerpt,
        categoryLabel: data.categoryLabel,
        filterKey: data.filterKey,
        readTime: data.readTime,
        author: data.author,
        dateLabel: data.dateLabel,
        featuredImage: data.featuredImage || '/deebe988389530890b26e194296bfa9a865cec79.png',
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
    action: 'BLOG_POST_CREATED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Created article "${created.title}" (${created.slug})`,
  });

  if (created.isPublished) {
    void notifyAdminsOfPublishedContent({
      actorId: auth.admin.id,
      actorName: auth.admin.fullName,
      contentType: 'Blog Article',
      title: created.title,
      publicPath: '/blog',
    });
  }

  return NextResponse.json({ item: created }, { status: 201 });
}

