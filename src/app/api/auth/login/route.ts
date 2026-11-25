import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { AttemptType } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { parseJsonBody, loginSchema } from '@/lib/validation';
import {
  DUMMY_BCRYPT_HASH,
  checkBruteForceStatus,
  getClientIp,
  getUserAgent,
  handleFailedPassword,
  logSecurityAudit,
  recordLoginAttempt,
} from '@/lib/security';
import {
  signAdminSession,
  signPendingTwoFactor,
  type AdminRoleType,
} from '@/lib/session-edge';
import { setPendingTwoFactorCookie, setSessionCookie } from '@/lib/auth';

export async function POST(request: Request) {
  const ipAddress = getClientIp(request);
  const userAgent = getUserAgent(request);

  const parsed = await parseJsonBody(request, loginSchema);
  if (parsed.error) return parsed.error;

  const email = parsed.data.email.toLowerCase();
  const { password } = parsed.data;

  // 1. Brute-force & Lockout pre-check
  const bf = await checkBruteForceStatus(ipAddress, email);
  if (bf.blocked) {
    await logSecurityAudit({
      action: bf.reason === 'ACCOUNT_LOCKED' ? 'LOGIN_BLOCKED_LOCKED' : 'LOGIN_BLOCKED_IP_LIMIT',
      ipAddress,
      userAgent,
      details: `Blocked login attempt for ${email}. Retry after ${bf.retryAfterSeconds}s.`,
    });
    return NextResponse.json(
      {
        error: `Access temporarily locked due to repeated failed attempts. Try again in ${Math.ceil(
          bf.retryAfterSeconds / 60
        )} minute(s).`,
        retryAfterSeconds: bf.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { 'Retry-After': String(bf.retryAfterSeconds) },
      }
    );
  }

  // 2. Fetch admin account and execute constant-time bcrypt check
  const user = await prisma.adminUser.findUnique({ where: { email } });
  const hashToCheck = user ? user.passwordHash : DUMMY_BCRYPT_HASH;
  const passwordMatches = await bcrypt.compare(password, hashToCheck);

  if (!user || !user.isActive || user.deletedAt !== null || !passwordMatches) {
    await recordLoginAttempt({
      ipAddress,
      email,
      attemptType: AttemptType.LOGIN,
      success: false,
      userAgent,
    });

    await logSecurityAudit({
      adminUserId: user?.id ?? null,
      action: 'LOGIN_FAILED',
      ipAddress,
      userAgent,
      details: user ? `Invalid password or inactive/deleted account for ${email}` : `Unknown admin email: ${email}`,
    });

    if (user && user.isActive && user.deletedAt === null) {
      const outcome = await handleFailedPassword(user, ipAddress, userAgent);
      if (outcome.lockedNow) {
        return NextResponse.json(
          {
            error: `Too many invalid credentials. Account locked for ${Math.ceil(
              outcome.retryAfterSeconds / 60
            )} minutes.`,
            retryAfterSeconds: outcome.retryAfterSeconds,
          },
          {
            status: 429,
            headers: { 'Retry-After': String(outcome.retryAfterSeconds) },
          }
        );
      }
    } else {
      await new Promise((resolve) => setTimeout(resolve, 400));
    }

    return NextResponse.json(
      { error: 'Invalid work email or passphrase.' },
      { status: 401 }
    );
  }

  // 3. Credentials valid -> clear brute-force counters or advance to 2FA
  await recordLoginAttempt({
    ipAddress,
    email,
    attemptType: AttemptType.LOGIN,
    success: true,
    userAgent,
  });

  if (user.twoFactorEnabled) {
    const pendingToken = await signPendingTwoFactor({
      sub: user.id,
      email: user.email,
    });

    await logSecurityAudit({
      adminUserId: user.id,
      action: 'LOGIN_STEP1_2FA_REQUIRED',
      ipAddress,
      userAgent,
      details: `Password verified for ${email}; awaiting 2FA TOTP verification.`,
    });

    const response = NextResponse.json({
      ok: true,
      requiresTwoFactor: true,
    });
    setPendingTwoFactorCookie(response, pendingToken);
    return response;
  }

  // 4. Issue full session cookie when 2FA is not enrolled
  await prisma.adminUser.update({
    where: { id: user.id },
    data: {
      failedAttempts: 0,
      lockoutUntil: null,
      lockoutCount24h: 0,
      lastLoginAt: new Date(),
      lastLoginIp: ipAddress,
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
    action: 'LOGIN_SUCCESS',
    ipAddress,
    userAgent,
    details: `Authenticated session started (2FA not yet enrolled).`,
  });

  const response = NextResponse.json({
    ok: true,
    requiresTwoFactor: false,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      twoFactorEnabled: user.twoFactorEnabled,
    },
  });
  setSessionCookie(response, sessionToken);
  return response;
}

