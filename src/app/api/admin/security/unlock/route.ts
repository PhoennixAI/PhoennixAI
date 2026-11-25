import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { parseJsonBody } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

const unlockSchema = z.discriminatedUnion('target', [
  z.object({ target: z.literal('account'), adminUserId: z.string().min(1) }),
  z.object({ target: z.literal('ip'), ipAddress: z.string().min(3) }),
]);

export async function POST(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  if (auth.error) return auth.error;

  const parsed = await parseJsonBody(request, unlockSchema);
  if (parsed.error) return parsed.error;

  const ipAddress = getClientIp(request);
  const userAgent = getUserAgent(request);

  if (parsed.data.target === 'account') {
    const existing = await prisma.adminUser.findFirst({
      where: { id: parsed.data.adminUserId, deletedAt: null },
      select: { id: true, email: true },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Admin user not found.' }, { status: 404 });
    }

    const user = await prisma.adminUser.update({
      where: { id: existing.id },
      data: {
        failedAttempts: 0,
        lockoutUntil: null,
        lockoutCount24h: 0,
      },
    });
    await prisma.loginAttempt.updateMany({
      where: { email: user.email, success: false, cleared: false },
      data: { cleared: true },
    });
    await logSecurityAudit({
      adminUserId: auth.admin.id,
      action: 'SECURITY_ACCOUNT_UNLOCKED',
      ipAddress,
      userAgent,
      details: `Unlocked admin account ${user.email}`,
    });
    return NextResponse.json({ ok: true });
  }

  await prisma.loginAttempt.updateMany({
    where: { ipAddress: parsed.data.ipAddress, success: false, cleared: false },
    data: { cleared: true },
  });
  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'SECURITY_IP_UNBLOCKED',
    ipAddress,
    userAgent,
    details: `Cleared brute-force counters for IP ${parsed.data.ipAddress}`,
  });

  return NextResponse.json({ ok: true });
}

