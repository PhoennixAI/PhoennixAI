import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { AttemptType } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { parseJsonBody, verify2faSchema } from '@/lib/validation';
import { decryptSecret, consumeBackupCode } from '@/lib/crypto';
import { verifyTotpCode } from '@/lib/totp';
import {
  PENDING_2FA_COOKIE,
  signAdminSession,
  verifyPendingTwoFactor,
  type AdminRoleType,
} from '@/lib/session-edge';
import { setSessionCookie } from '@/lib/auth';
import {
  checkAttemptRateLimit,
  getClientIp,
  getUserAgent,
  logSecurityAudit,
  recordLoginAttempt,
} from '@/lib/security';

export async function POST(request: Request) {
  const ipAddress = getClientIp(request);
  const userAgent = getUserAgent(request);

  const cookieStore = await cookies();
  const pendingToken = cookieStore.get(PENDING_2FA_COOKIE)?.value;
  const pending = pendingToken ? await verifyPendingTwoFactor(pendingToken) : null;

  if (!pending) {
    return NextResponse.json(
      { error: 'Verification window expired. Please sign in again.' },
      { status: 401 }
    );
  }

  const parsed = await parseJsonBody(request, verify2faSchema);
  if (parsed.error) return parsed.error;

  const { code, isBackupCode } = parsed.data;

  // Enforce strict 2FA attempt rate limit (5 failures per 10 minutes)
  const limit = await checkAttemptRateLimit({
    ipAddress,
    email: pending.email,
    attemptType: AttemptType.TWO_FACTOR,
    maxAttempts: 5,
    windowMinutes: 10,
    onlyFailures: true,
  });

  if (!limit.allowed) {
    await prisma.adminUser.update({
      where: { id: pending.sub },
      data: { lockoutUntil: new Date(Date.now() + 15 * 60 * 1000) },
    });
    await logSecurityAudit({
      adminUserId: pending.sub,
      action: '2FA_LOCKOUT_TRIGGERED',
      ipAddress,
      userAgent,
      details: 'Locked account for 15 minutes after 5 invalid 2FA attempts.',
    });

    const lockedRes = NextResponse.json(
      { error: 'Too many invalid 2FA codes. Account locked for 15 minutes.' },
      { status: 429, headers: { 'Retry-After': '900' } }
    );
    lockedRes.cookies.set(PENDING_2FA_COOKIE, '', { path: '/', maxAge: 0 });
    return lockedRes;
  }

  const user = await prisma.adminUser.findUnique({
    where: { id: pending.sub },
  });

  if (!user || !user.isActive || user.deletedAt !== null || !user.twoFactorEnabled || !user.twoFactorSecret) {
    return NextResponse.json({ error: 'Account not eligible for 2FA.' }, { status: 403 });
  }

  let verified = false;
  let usedBackup = false;
  let updatedBackupJson = user.backupCodes ?? '[]';

  if (isBackupCode || /[A-Za-z-]/.test(code)) {
    const res = await consumeBackupCode(code, user.backupCodes);
    verified = res.valid;
    usedBackup = res.valid;
    updatedBackupJson = res.remainingJson;
  } else {
    const secretBase32 = decryptSecret(user.twoFactorSecret);
    verified = verifyTotpCode(secretBase32, code);
  }

  if (!verified) {
    await recordLoginAttempt({
      ipAddress,
      email: user.email,
      attemptType: AttemptType.TWO_FACTOR,
      success: false,
      userAgent,
    });
    await logSecurityAudit({
      adminUserId: user.id,
      action: '2FA_FAILED',
      ipAddress,
      userAgent,
      details: `Invalid ${isBackupCode ? 'backup' : 'TOTP'} verification code entered.`,
    });
    return NextResponse.json(
      { error: 'Invalid verification code. Please check your authenticator and try again.' },
      { status: 401 }
    );
  }

  await recordLoginAttempt({
    ipAddress,
    email: user.email,
    attemptType: AttemptType.TWO_FACTOR,
    success: true,
    userAgent,
  });

  await prisma.adminUser.update({
    where: { id: user.id },
    data: {
      failedAttempts: 0,
      lockoutUntil: null,
      lockoutCount24h: 0,
      lastLoginAt: new Date(),
      lastLoginIp: ipAddress,
      ...(usedBackup ? { backupCodes: updatedBackupJson } : {}),
    },
  });

  const sessionToken = await signAdminSession({
    sub: user.id,
    email: user.email,
    role: user.role as AdminRoleType,
    fullName: user.fullName,
    sv: user.sessionVersion,
  });

  await logSecurityAudit({
    adminUserId: user.id,
    action: usedBackup ? 'LOGIN_SUCCESS_BACKUP_CODE' : 'LOGIN_SUCCESS',
    ipAddress,
    userAgent,
    details: usedBackup
      ? 'Authenticated session granted using single-use 2FA backup recovery code.'
      : 'Authenticated session granted with 2FA TOTP verification.',
  });

  const response = NextResponse.json({
    ok: true,
    usedBackupCode: usedBackup,
  });
  setSessionCookie(response, sessionToken);
  response.cookies.set(PENDING_2FA_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}

