import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { faqSchema, parseJsonBody } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const parsed = await parseJsonBody(request, faqSchema);
  if (parsed.error) return parsed.error;

  const existing = await prisma.faqItem.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'FAQ not found.' }, { status: 404 });
  }

  const updated = await prisma.faqItem.update({
    where: { id },
    data: parsed.data,
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'FAQ_UPDATED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Updated FAQ: "${updated.question.slice(0, 80)}"`,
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
  const existing = await prisma.faqItem.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'FAQ not found.' }, { status: 404 });
  }

  await prisma.faqItem.update({
    where: { id },
    data: { deletedAt: new Date(), deletedBy: auth.admin.email },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'FAQ_SOFT_DELETED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Soft-deleted FAQ: "${existing.question.slice(0, 80)}"`,
  });

  return NextResponse.json({ ok: true });
}

