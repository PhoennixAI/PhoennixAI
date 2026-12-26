import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { DEFAULT_INDICATIVE_PACKAGES } from '@/data/indicativePackages';
import { z } from 'zod';

const packageSchema = z.object({
  name: z.string().trim().min(1, 'Package name is required.').max(160),
  slug: z.string().trim().min(1).max(180).optional(),
  priceLabel: z.string().trim().min(1, 'Price label is required.').max(120),
  description: z.string().trim().min(1, 'Description is required.').max(1500),
  features: z.array(z.string().trim().min(1)).default([]),
  ctaLabel: z.string().trim().min(1).max(80).default('DISCUSS SCOPE'),
  isFeatured: z.boolean().default(false),
  featuredBadge: z.string().trim().max(80).default('MOST POPULAR'),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

function toSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const total = await prisma.indicativePackage.count();
  if (total === 0) {
    await prisma.indicativePackage.createMany({
      data: DEFAULT_INDICATIVE_PACKAGES.map((pkg) => ({
        slug: pkg.slug,
        name: pkg.name,
        priceLabel: pkg.priceLabel,
        description: pkg.description,
        featuresJson: JSON.stringify(pkg.features),
        ctaLabel: pkg.ctaLabel,
        isFeatured: pkg.isFeatured,
        featuredBadge: pkg.featuredBadge,
        isPublished: true,
        sortOrder: pkg.sortOrder,
      })),
    });
  }

  const items = await prisma.indicativePackage.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = packageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed.' },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const baseSlug = toSlug(d.slug || d.name) || 'package';
  let slug = baseSlug;
  const conflict = await prisma.indicativePackage.findUnique({ where: { slug } });
  if (conflict) {
    slug = `${baseSlug}-${Date.now().toString(36)}`;
  }

  const created = await prisma.indicativePackage.create({
    data: {
      slug,
      name: d.name,
      priceLabel: d.priceLabel,
      description: d.description,
      featuresJson: JSON.stringify(d.features),
      ctaLabel: d.ctaLabel || 'DISCUSS SCOPE',
      isFeatured: d.isFeatured,
      featuredBadge: d.featuredBadge || 'MOST POPULAR',
      isPublished: d.isPublished,
      sortOrder: d.sortOrder,
    },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'PACKAGE_CREATED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Created indicative package: "${created.name}" (${created.priceLabel})`,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}
