import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { parseJsonBody, resetPasswordSchema } from '@/lib/validation';
import { sha256Hex } from '@/lib/crypto';
import {
  getClientIp,
  getUserAgent,
  logSecurityAudit,
  validatePasswordStrength,
} from '@/lib/security';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const rawToken = url.searchParams.get('token')?.trim();

  if (!rawToken || rawToken.length < 32) {
    return NextResponse.json({ valid: false, reason: 'Missing or malformed token.' }, { status: 400 });
  }

  const tokenHash = sha256Hex(rawToken);
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { adminUser: { select: { email: true, isActive: true, deletedAt: true } } },
  });

  if (
    !record ||
    record.usedAt ||
    record.expiresAt <= new Date() ||
    !record.adminUser.isActive ||
    record.adminUser.deletedAt !== null
  ) {
    return NextResponse.json({
      valid: false,
      reason: 'This recovery link has expired or already been used.',
    });
  }

  return NextResponse.json({
    valid: true,
    email: record.adminUser.email,
  });
}

export async function POST(request: Request) {
  const ipAddress = getClientIp(request);
  const userAgent = getUserAgent(request);

  const parsed = await parseJsonBody(request, resetPasswordSchema);
  if (parsed.error) return parsed.error;

  const { token, password } = parsed.data;
  const strength = validatePasswordStrength(password);
  if (!strength.valid) {
    return NextResponse.json({ error: strength.message }, { status: 400 });
  }

  const tokenHash = sha256Hex(token);
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { adminUser: true },
  });

  if (
    !record ||
    record.usedAt !== null ||
    record.expiresAt <= new Date() ||
    !record.adminUser.isActive ||
    record.adminUser.deletedAt !== null
  ) {
    return NextResponse.json(
      { error: 'This recovery link is invalid, expired, or has already been used.' },
      { status: 400 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.$transaction([
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
    prisma.adminUser.update({
      where: { id: record.adminUserId },
      data: {
        passwordHash,
        failedAttempts: 0,
        lockoutUntil: null,
        lockoutCount24h: 0,
        sessionVersion: { increment: 1 },
      },
    }),
  ]);

  await logSecurityAudit({
    adminUserId: record.adminUserId,
    action: 'PASSWORD_RESET_COMPLETED',
    ipAddress,
    userAgent,
    details: 'Password reset via cryptographic token. All previous sessions invalidated.',
  });

  return NextResponse.json({
    ok: true,
    message: 'Your passphrase has been updated. You may now sign in.',
  });
}

