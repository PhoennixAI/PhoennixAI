import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { z } from 'zod';

const packagePatchSchema = z.object({
  name: z.string().trim().min(1, 'Package name is required.').max(160),
  priceLabel: z.string().trim().min(1, 'Price label is required.').max(120),
  description: z.string().trim().min(1, 'Description is required.').max(1500),
  features: z.array(z.string().trim().min(1)).default([]),
  ctaLabel: z.string().trim().min(1).max(80).default('DISCUSS SCOPE'),
  isFeatured: z.boolean().default(false),
  featuredBadge: z.string().trim().max(80).default('MOST POPULAR'),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = packagePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed.' },
      { status: 400 }
    );
  }

  const existing = await prisma.indicativePackage.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'Indicative package not found.' }, { status: 404 });
  }

  const d = parsed.data;
  const updated = await prisma.indicativePackage.update({
    where: { id },
    data: {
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
    action: 'PACKAGE_UPDATED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Updated indicative package: "${updated.name}" (${updated.priceLabel})`,
  });

  return NextResponse.json({ item: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.indicativePackage.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'Indicative package not found.' }, { status: 404 });
  }

  await prisma.indicativePackage.update({
    where: { id },
    data: { deletedAt: new Date(), deletedBy: auth.admin.email },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'PACKAGE_SOFT_DELETED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Soft-deleted indicative package: "${existing.name}"`,
  });

  return NextResponse.json({ ok: true });
}
