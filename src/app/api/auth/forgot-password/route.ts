import { NextResponse } from 'next/server';
import { AttemptType } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { parseJsonBody, forgotPasswordSchema } from '@/lib/validation';
import { generateSecureToken, sha256Hex } from '@/lib/crypto';
import { sendPasswordResetEmail } from '@/lib/email';
import {
  checkAttemptRateLimit,
  getClientIp,
  getUserAgent,
  logSecurityAudit,
  recordLoginAttempt,
} from '@/lib/security';

const GENERIC_SUCCESS_MESSAGE =
  'If an active administrator account matches this email, a password recovery link has been dispatched via Resend.';

export async function POST(request: Request) {
  const ipAddress = getClientIp(request);
  const userAgent = getUserAgent(request);

  const parsed = await parseJsonBody(request, forgotPasswordSchema);
  if (parsed.error) return parsed.error;

  const email = parsed.data.email.toLowerCase();

  // Rate limit forgot-password dispatches (max 3 requests per 15 min)
  const limit = await checkAttemptRateLimit({
    ipAddress,
    email,
    attemptType: AttemptType.FORGOT_PASSWORD,
    maxAttempts: 3,
    windowMinutes: 15,
  });

  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: 'Too many recovery requests. Please wait 15 minutes before requesting another reset link.',
      },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
    );
  }

  await recordLoginAttempt({
    ipAddress,
    email,
    attemptType: AttemptType.FORGOT_PASSWORD,
    success: true,
    userAgent,
  });

  const user = await prisma.adminUser.findUnique({ where: { email } });

  if (user && user.isActive && user.deletedAt === null) {
    const rawToken = generateSecureToken(32);
    const tokenHash = sha256Hex(rawToken);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 min validity

    await prisma.$transaction([
      prisma.passwordResetToken.updateMany({
        where: { adminUserId: user.id, usedAt: null },
        data: { usedAt: new Date() },
      }),
      prisma.passwordResetToken.create({
        data: {
          tokenHash,
          adminUserId: user.id,
          expiresAt,
        },
      }),
    ]);

    const appUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
    const resetUrl = `${appUrl}/admin/reset-password?token=${rawToken}`;

    try {
      const dispatch = await sendPasswordResetEmail({
        to: user.email,
        fullName: user.fullName,
        resetUrl,
      });

      await logSecurityAudit({
        adminUserId: user.id,
        action: 'PASSWORD_RESET_DISPATCHED',
        ipAddress,
        userAgent,
        details: `Password reset email dispatched (${dispatch.mode}). Expires in 30 minutes.`,
      });
    } catch (err) {
      console.error('[forgot-password] Email dispatch failed:', err);
      return NextResponse.json(
        { error: 'Unable to dispatch recovery email right now. Check Resend configuration.' },
        { status: 500 }
      );
    }
  } else {
    await logSecurityAudit({
      action: 'PASSWORD_RESET_UNKNOWN_EMAIL',
      ipAddress,
      userAgent,
      details: `Recovery requested for non-existent or inactive email: ${email}`,
    });
  }

  return NextResponse.json({
    ok: true,
    message: GENERIC_SUCCESS_MESSAGE,
  });
}

