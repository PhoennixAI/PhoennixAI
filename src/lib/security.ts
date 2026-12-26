import { AttemptType, type AdminUser } from '@prisma/client';
import { prisma } from '@/lib/prisma';

/** Valid bcrypt hash of a random string for constant-time comparison on unknown emails. */
export const DUMMY_BCRYPT_HASH =
  '$2b$12$KIX9x5dZ1V8sX/7H5O1BFeR6sE5eT9y9yG2V/7kU9gA5F3h7sY8mW';

/** Extracts the client IP address from request headers with safe fallback. */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp.slice(0, 64);
  return '127.0.0.1';
}

/** Extracts a sanitized User-Agent header. */
export function getUserAgent(request: Request): string | null {
  const ua = request.headers.get('user-agent');
  return ua ? ua.slice(0, 500) : null;
}

/** Records an immutable security audit event in the database. */
export async function logSecurityAudit(params: {
  adminUserId?: string | null;
  action: string;
  ipAddress: string;
  userAgent?: string | null;
  details?: string | null;
}): Promise<void> {
  try {
    await prisma.securityAuditLog.create({
      data: {
        adminUserId: params.adminUserId ?? null,
        action: params.action,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent ?? null,
        details: params.details ?? null,
      },
    });
  } catch (err) {
    console.error('[security-audit] Failed to write log:', err);
  }
}

/** Evaluates account lockout and IP-level brute-force thresholds before login. */
export async function checkBruteForceStatus(
  ipAddress: string,
  email: string
): Promise<{
  blocked: boolean;
  retryAfterSeconds: number;
  reason: string;
}> {
  const now = new Date();
  const normalizedEmail = email.trim().toLowerCase();

  const [user, ipFailures] = await Promise.all([
    prisma.adminUser.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, lockoutUntil: true },
    }),
    prisma.loginAttempt.count({
      where: {
        ipAddress,
        attemptType: AttemptType.LOGIN,
        success: false,
        cleared: false,
        timestamp: { gte: new Date(now.getTime() - 15 * 60 * 1000) },
      },
    }),
  ]);

  if (user?.lockoutUntil && user.lockoutUntil > now) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((user.lockoutUntil.getTime() - now.getTime()) / 1000)
    );
    return {
      blocked: true,
      retryAfterSeconds,
      reason: 'ACCOUNT_LOCKED',
    };
  }

  if (ipFailures >= 10) {
    const oldestInWindow = await prisma.loginAttempt.findFirst({
      where: {
        ipAddress,
        attemptType: AttemptType.LOGIN,
        success: false,
        cleared: false,
        timestamp: { gte: new Date(now.getTime() - 15 * 60 * 1000) },
      },
      orderBy: { timestamp: 'asc' },
    });
    const expiresAt = oldestInWindow
      ? oldestInWindow.timestamp.getTime() + 15 * 60 * 1000
      : now.getTime() + 15 * 60 * 1000;
    const retryAfterSeconds = Math.max(1, Math.ceil((expiresAt - now.getTime()) / 1000));
    return {
      blocked: true,
      retryAfterSeconds,
      reason: 'IP_RATE_LIMITED',
    };
  }

  return { blocked: false, retryAfterSeconds: 0, reason: '' };
}

/** Logs an attempt in the LoginAttempt table for sliding-window rate checks. */
export async function recordLoginAttempt(params: {
  ipAddress: string;
  email: string;
  attemptType: AttemptType;
  success: boolean;
  userAgent?: string | null;
}): Promise<void> {
  await prisma.loginAttempt.create({
    data: {
      ipAddress: params.ipAddress,
      email: params.email.trim().toLowerCase(),
      attemptType: params.attemptType,
      success: params.success,
      userAgent: params.userAgent ?? null,
    },
  });
}

/** Applies exponential backoff & progressive account lockout after failed password attempts. */
export async function handleFailedPassword(
  user: Pick<AdminUser, 'id' | 'email' | 'failedAttempts' | 'lockoutCount24h' | 'lockoutUntil'>,
  ipAddress: string,
  userAgent: string | null
): Promise<{ lockedNow: boolean; retryAfterSeconds: number; failedAttempts: number }> {
  const nextFailed = user.failedAttempts + 1;
  let lockoutUntil: Date | null = null;
  let retryAfterSeconds = 0;
  let nextLockoutCount = user.lockoutCount24h;
  let lockedNow = false;

  if (nextFailed >= 5) {
    nextLockoutCount = user.lockoutCount24h + 1;
    // Escalating cooldown: 15m -> 30m -> 60m
    const lockMinutes = nextLockoutCount >= 3 ? 60 : nextLockoutCount === 2 ? 30 : 15;
    lockoutUntil = new Date(Date.now() + lockMinutes * 60 * 1000);
    retryAfterSeconds = lockMinutes * 60;
    lockedNow = true;
  }

  await prisma.adminUser.update({
    where: { id: user.id },
    data: {
      failedAttempts: nextFailed,
      lockoutUntil,
      lockoutCount24h: nextLockoutCount,
    },
  });

  if (lockedNow) {
    await logSecurityAudit({
      adminUserId: user.id,
      action: 'LOCKOUT_TRIGGERED',
      ipAddress,
      userAgent,
      details: `Account locked for ${Math.round(retryAfterSeconds / 60)} minutes after ${nextFailed} consecutive failed attempts.`,
    });
  }

  // Synthetic progressive response delay to slow credential stuffing
  const delayMs = Math.min(nextFailed * 350, 1800);
  await new Promise((resolve) => setTimeout(resolve, delayMs));

  return { lockedNow, retryAfterSeconds, failedAttempts: nextFailed };
}

/** Generic sliding-window rate limiter backed by LoginAttempt rows. */
export async function checkAttemptRateLimit(params: {
  ipAddress: string;
  email: string;
  attemptType: AttemptType;
  maxAttempts: number;
  windowMinutes: number;
  onlyFailures?: boolean;
}): Promise<{ allowed: boolean; count: number; retryAfterSeconds: number }> {
  const since = new Date(Date.now() - params.windowMinutes * 60 * 1000);
  const count = await prisma.loginAttempt.count({
    where: {
      attemptType: params.attemptType,
      cleared: false,
      timestamp: { gte: since },
      ...(params.onlyFailures ? { success: false } : {}),
      OR: [{ ipAddress: params.ipAddress }, { email: params.email.trim().toLowerCase() }],
    },
  });

  if (count >= params.maxAttempts) {
    return {
      allowed: false,
      count,
      retryAfterSeconds: params.windowMinutes * 60,
    };
  }

  return { allowed: true, count, retryAfterSeconds: 0 };
}

/** Enforces password complexity for all admin passwords and resets. */
export function validatePasswordStrength(password: string): {
  valid: boolean;
  message?: string;
} {
  if (password.length < 12) {
    return { valid: false, message: 'Password must be at least 12 characters long.' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must include at least one uppercase letter.' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must include at least one lowercase letter.' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must include at least one number.' };
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return { valid: false, message: 'Password must include at least one special character.' };
  }
  return { valid: true };
}

