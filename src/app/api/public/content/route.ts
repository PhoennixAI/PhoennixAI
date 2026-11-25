import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { DEFAULT_SITE_SETTINGS, pickPublicSiteSettings } from '@/lib/site-settings';
import { DEFAULT_LEGAL_DOCUMENTS, isLegalSlug } from '@/data/legalDocuments';

function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const type = url.searchParams.get('type');

  try {
    if (type === 'posts') {
      const posts = await prisma.blogPost.findMany({
        where: { isPublished: true, deletedAt: null },
        orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }],
      });
      return NextResponse.json({
        fallback: false,
        items: posts.map((p) => ({
          id: p.slug,
          featured: p.isFeatured,
          categoryLabel: p.categoryLabel,
          filterKey: p.filterKey,
          readTime: p.readTime,
          title: p.title,
          excerpt: p.excerpt,
          author: p.author,
          date: p.dateLabel,
          image: p.featuredImage || '/deebe988389530890b26e194296bfa9a865cec79.png',
          imagePosition: p.imagePosition || undefined,
          sections: safeJsonParse<{ heading: string; body: string }[]>(p.sectionsJson, []),
        })),
      });
    }

    if (type === 'case-studies') {
      const studies = await prisma.caseStudy.findMany({
        where: { isPublished: true, deletedAt: null },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      });
      return NextResponse.json({
        fallback: false,
        items: studies.map((s) => ({
          slug: s.slug,
          metric: s.metricHighlight,
          client: s.clientName,
          infrastructureType: s.infrastructureType,
          headline: s.headline,
          date: s.dateLabel,
          summary: s.summary,
          techStack: safeJsonParse<string[]>(s.techStackJson, []),
          bottleneck: s.bottleneck,
          architecture: s.architecture,
          financialImpact: s.financialImpact,
        })),
      });
    }

    if (type === 'careers') {
      const roles = await prisma.careerRole.findMany({
        where: { isActive: true, deletedAt: null },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      });
      return NextResponse.json({
        fallback: false,
        items: roles.map((r) => ({
          id: r.slug,
          title: r.title,
          displayName: r.displayName,
          team: r.team,
          locationType: r.locationType,
          summary: r.summary,
          deliverables: safeJsonParse<string[]>(r.deliverablesJson, []),
        })),
      });
    }

    if (type === 'white-label') {
      const templates = await prisma.whiteLabelTemplate.findMany({
        where: { isPublished: true, deletedAt: null },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      });
      return NextResponse.json({
        fallback: false,
        items: templates.map((t) => ({
          id: t.slug,
          iconKey: t.iconKey,
          title: t.title,
          modalTitle: t.modalTitle,
          description: t.description,
          tags: safeJsonParse<string[]>(t.tagsJson, []),
        })),
      });
    }

    if (type === 'faqs') {
      const faqs = await prisma.faqItem.findMany({
        where: { isPublished: true, deletedAt: null },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      });
      return NextResponse.json({
        fallback: false,
        items: faqs.map((f) => ({
          id: f.id,
          question: f.question,
          answer: f.answer,
        })),
      });
    }

    if (type === 'site-settings') {
      const row = await prisma.siteSettings.findUnique({
        where: { id: 'default' },
      });
      return NextResponse.json({
        fallback: false,
        settings: pickPublicSiteSettings(row),
      });
    }

    if (type === 'legal') {
      const slug = url.searchParams.get('slug');
      if (slug) {
        if (!isLegalSlug(slug)) {
          return NextResponse.json({ error: 'Unknown legal document.' }, { status: 404 });
        }
        const row = await prisma.legalDocument.findUnique({ where: { slug } });
        const fallbackDoc = DEFAULT_LEGAL_DOCUMENTS.find((d) => d.slug === slug);
        const item = row && row.isPublished ? row : fallbackDoc;
        return NextResponse.json({ fallback: !row, item });
      }

      const rows = await prisma.legalDocument.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: 'asc' },
      });
      return NextResponse.json({
        fallback: rows.length === 0,
        items: rows.length > 0 ? rows : DEFAULT_LEGAL_DOCUMENTS,
      });
    }

    return NextResponse.json({ error: 'Unknown content type requested.' }, { status: 400 });
  } catch (err) {
    console.warn('[public/content] Falling back to static data:', err);
    if (type === 'site-settings') {
      return NextResponse.json({ fallback: true, settings: DEFAULT_SITE_SETTINGS });
    }
    if (type === 'legal') {
      return NextResponse.json({ fallback: true, items: DEFAULT_LEGAL_DOCUMENTS });
    }
    return NextResponse.json({ fallback: true, items: [] });
  }
}

