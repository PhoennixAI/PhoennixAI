import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { faqSchema, parseJsonBody } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const items = await prisma.faqItem.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  const parsed = await parseJsonBody(request, faqSchema);
  if (parsed.error) return parsed.error;

  const created = await prisma.faqItem.create({
    data: parsed.data,
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'FAQ_CREATED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Created FAQ: "${created.question.slice(0, 80)}"`,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}

