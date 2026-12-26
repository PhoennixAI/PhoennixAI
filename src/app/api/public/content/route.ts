import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { DEFAULT_SITE_SETTINGS, pickPublicSiteSettings } from '@/lib/site-settings';
import { DEFAULT_LEGAL_DOCUMENTS, isLegalSlug } from '@/data/legalDocuments';
import { DEFAULT_INDICATIVE_PACKAGES } from '@/data/indicativePackages';
import { DEFAULT_TEAM_MEMBERS } from '@/data/teamMembers';
import { DEFAULT_TESTIMONIALS } from '@/data/testimonials';
import {
  DEFAULT_DEMO_CATALOG_ITEMS,
  DEFAULT_DEMO_SLIDES,
  type DemoCatalogCategory,
  type DemoSlideActionType,
} from '@/data/demoHub';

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

    if (type === 'packages') {
      const packages = await prisma.indicativePackage.findMany({
        where: { isPublished: true, deletedAt: null },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      });
      if (packages.length === 0) {
        return NextResponse.json({
          fallback: true,
          items: DEFAULT_INDICATIVE_PACKAGES,
        });
      }
      return NextResponse.json({
        fallback: false,
        items: packages.map((pkg) => ({
          id: pkg.id,
          slug: pkg.slug,
          name: pkg.name,
          priceLabel: pkg.priceLabel,
          description: pkg.description,
          features: safeJsonParse<string[]>(pkg.featuresJson, []),
          ctaLabel: pkg.ctaLabel,
          isFeatured: pkg.isFeatured,
          featuredBadge: pkg.featuredBadge,
          sortOrder: pkg.sortOrder,
        })),
      });
    }

    if (type === 'team') {
      const total = await prisma.teamMember.count();
      if (total === 0) {
        return NextResponse.json({
          fallback: true,
          items: DEFAULT_TEAM_MEMBERS,
        });
      }
      const members = await prisma.teamMember.findMany({
        where: { isPublished: true, deletedAt: null },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      });
      return NextResponse.json({
        fallback: false,
        items: members.map((m) => ({
          id: m.id,
          slug: m.slug,
          name: m.name,
          role: m.role,
          specialty: m.specialty,
          bio: m.bio,
          imageUrl: m.imageUrl,
          linkedinUrl: m.linkedinUrl,
          email: m.email,
          isPublished: m.isPublished,
          sortOrder: m.sortOrder,
        })),
      });
    }

    if (type === 'testimonials') {
      const total = prisma.testimonial ? await prisma.testimonial.count() : 0;
      if (total === 0 || !prisma.testimonial) {
        return NextResponse.json({
          fallback: true,
          items: DEFAULT_TESTIMONIALS,
        });
      }
      const testimonials = await prisma.testimonial.findMany({
        where: { isPublished: true, deletedAt: null },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      });
      return NextResponse.json({
        fallback: false,
        items: testimonials.map((t) => ({
          id: t.id,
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

    if (type === 'demo-hub') {
      const [slideTotal, itemTotal] = await Promise.all([
        prisma.demoCarouselSlide ? prisma.demoCarouselSlide.count() : Promise.resolve(0),
        prisma.demoHubItem ? prisma.demoHubItem.count() : Promise.resolve(0),
      ]);

      const slides =
        slideTotal === 0 || !prisma.demoCarouselSlide
          ? DEFAULT_DEMO_SLIDES
          : (
              await prisma.demoCarouselSlide.findMany({
                where: { isPublished: true, deletedAt: null },
                orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
              })
            ).map((s) => ({
              id: s.id,
              slug: s.slug,
              eyebrow: s.eyebrow,
              title: s.title,
              description: s.description,
              ctaLabel: s.ctaLabel,
              actionType: (['scroll', 'connect', 'filter-research', 'link'].includes(s.actionType)
                ? s.actionType
                : 'scroll') as DemoSlideActionType,
              actionTarget: s.actionTarget,
              artworkSrc: s.artworkSrc,
              artworkAlt: s.artworkAlt,
              meshBgSrc: s.meshBgSrc,
              waveBgSrc: s.waveBgSrc,
              fullBleedArtwork: s.fullBleedArtwork,
              isPublished: s.isPublished,
              sortOrder: s.sortOrder,
            }));

      const items =
        itemTotal === 0 || !prisma.demoHubItem
          ? DEFAULT_DEMO_CATALOG_ITEMS
          : (
              await prisma.demoHubItem.findMany({
                where: { isPublished: true, deletedAt: null },
                orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
              })
            ).map((d) => ({
              id: d.id,
              slug: d.slug,
              title: d.title,
              description: d.description,
              imageUrl: d.imageUrl,
              badge: d.badge,
              badgeVariant: (d.badgeVariant === 'muted' ? 'muted' : 'olive') as 'olive' | 'muted',
              categories: safeJsonParse<DemoCatalogCategory[]>(d.categoriesJson, []),
              primaryAction: {
                label: d.primaryLabel,
                ...(d.primaryHref ? { href: d.primaryHref } : {}),
                ...(d.primaryTopic ? { connectTopic: d.primaryTopic } : {}),
              },
              ...(d.secondaryLabel
                ? {
                    secondaryAction: {
                      label: d.secondaryLabel,
                      ...(d.secondaryHref ? { href: d.secondaryHref } : {}),
                      ...(d.secondaryTopic ? { connectTopic: d.secondaryTopic } : {}),
                    },
                  }
                : {}),
              isPublished: d.isPublished,
              sortOrder: d.sortOrder,
            }));

      return NextResponse.json({
        fallback: slideTotal === 0 && itemTotal === 0,
        slides,
        items,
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
        if (row) {
          if (!row.isPublished) {
            return NextResponse.json(
              { error: 'This document is currently unpublished.' },
              { status: 404 }
            );
          }
          return NextResponse.json({ fallback: false, item: row });
        }
        const fallbackDoc = DEFAULT_LEGAL_DOCUMENTS.find((d) => d.slug === slug);
        return NextResponse.json({ fallback: true, item: fallbackDoc });
      }

      const allRows = await prisma.legalDocument.findMany({
        orderBy: { createdAt: 'asc' },
      });
      if (allRows.length > 0) {
        return NextResponse.json({
          fallback: false,
          items: allRows.filter((r) => r.isPublished),
        });
      }
      return NextResponse.json({
        fallback: true,
        items: DEFAULT_LEGAL_DOCUMENTS,
      });
    }

    return NextResponse.json({ error: 'Unknown content type requested.' }, { status: 400 });
  } catch (err) {
    console.warn('[public/content] Falling back to static data:', err);
    if (type === 'team') {
      const total = await prisma.teamMember.count();
      if (total === 0) {
        return NextResponse.json({
          fallback: true,
          items: DEFAULT_TEAM_MEMBERS,
        });
      }
      const members = await prisma.teamMember.findMany({
        where: { isPublished: true, deletedAt: null },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      });
      return NextResponse.json({
        fallback: false,
        items: members.map((m) => ({
          id: m.id,
          slug: m.slug,
          name: m.name,
          role: m.role,
          specialty: m.specialty,
          bio: m.bio,
          imageUrl: m.imageUrl,
          linkedinUrl: m.linkedinUrl,
          email: m.email,
          isPublished: m.isPublished,
          sortOrder: m.sortOrder,
        })),
      });
    }

    if (type === 'testimonials') {
      const total = prisma.testimonial ? await prisma.testimonial.count() : 0;
      if (total === 0 || !prisma.testimonial) {
        return NextResponse.json({
          fallback: true,
          items: DEFAULT_TESTIMONIALS,
        });
      }
      const testimonials = await prisma.testimonial.findMany({
        where: { isPublished: true, deletedAt: null },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      });
      return NextResponse.json({
        fallback: false,
        items: testimonials.map((t) => ({
          id: t.id,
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

    if (type === 'demo-hub') {
      const [slideTotal, itemTotal] = await Promise.all([
        prisma.demoCarouselSlide ? prisma.demoCarouselSlide.count() : Promise.resolve(0),
        prisma.demoHubItem ? prisma.demoHubItem.count() : Promise.resolve(0),
      ]);

      const slides =
        slideTotal === 0 || !prisma.demoCarouselSlide
          ? DEFAULT_DEMO_SLIDES
          : (
              await prisma.demoCarouselSlide.findMany({
                where: { isPublished: true, deletedAt: null },
                orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
              })
            ).map((s) => ({
              id: s.id,
              slug: s.slug,
              eyebrow: s.eyebrow,
              title: s.title,
              description: s.description,
              ctaLabel: s.ctaLabel,
              actionType: (['scroll', 'connect', 'filter-research', 'link'].includes(s.actionType)
                ? s.actionType
                : 'scroll') as DemoSlideActionType,
              actionTarget: s.actionTarget,
              artworkSrc: s.artworkSrc,
              artworkAlt: s.artworkAlt,
              meshBgSrc: s.meshBgSrc,
              waveBgSrc: s.waveBgSrc,
              fullBleedArtwork: s.fullBleedArtwork,
              isPublished: s.isPublished,
              sortOrder: s.sortOrder,
            }));

      const items =
        itemTotal === 0 || !prisma.demoHubItem
          ? DEFAULT_DEMO_CATALOG_ITEMS
          : (
              await prisma.demoHubItem.findMany({
                where: { isPublished: true, deletedAt: null },
                orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
              })
            ).map((d) => ({
              id: d.id,
              slug: d.slug,
              title: d.title,
              description: d.description,
              imageUrl: d.imageUrl,
              badge: d.badge,
              badgeVariant: (d.badgeVariant === 'muted' ? 'muted' : 'olive') as 'olive' | 'muted',
              categories: safeJsonParse<DemoCatalogCategory[]>(d.categoriesJson, []),
              primaryAction: {
                label: d.primaryLabel,
                ...(d.primaryHref ? { href: d.primaryHref } : {}),
                ...(d.primaryTopic ? { connectTopic: d.primaryTopic } : {}),
              },
              ...(d.secondaryLabel
                ? {
                    secondaryAction: {
                      label: d.secondaryLabel,
                      ...(d.secondaryHref ? { href: d.secondaryHref } : {}),
                      ...(d.secondaryTopic ? { connectTopic: d.secondaryTopic } : {}),
                    },
                  }
                : {}),
              isPublished: d.isPublished,
              sortOrder: d.sortOrder,
            }));

      return NextResponse.json({
        fallback: slideTotal === 0 && itemTotal === 0,
        slides,
        items,
      });
    }

    if (type === 'site-settings') {
      return NextResponse.json({ fallback: true, settings: DEFAULT_SITE_SETTINGS });
    }
    if (type === 'legal') {
      return NextResponse.json({ fallback: true, items: DEFAULT_LEGAL_DOCUMENTS });
    }
    if (type === 'packages') {
      return NextResponse.json({ fallback: true, items: DEFAULT_INDICATIVE_PACKAGES });
    }
    if (type === 'team') {
      return NextResponse.json({ fallback: true, items: DEFAULT_TEAM_MEMBERS });
    }
    if (type === 'testimonials') {
      return NextResponse.json({ fallback: true, items: DEFAULT_TESTIMONIALS });
    }
    if (type === 'demo-hub') {
      return NextResponse.json({
        fallback: true,
        slides: DEFAULT_DEMO_SLIDES,
        items: DEFAULT_DEMO_CATALOG_ITEMS,
      });
    }
    return NextResponse.json({ fallback: true, items: [] });
  }
}

