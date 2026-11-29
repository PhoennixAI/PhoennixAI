import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { AdminRole } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { parseJsonBody } from '@/lib/validation';
import { generateSecureToken, sha256Hex } from '@/lib/crypto';
import { sendPasswordResetEmail } from '@/lib/email';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

const inviteAdminSchema = z.object({
  email: z.string().trim().email('Valid email is required.'),
  fullName: z.string().trim().min(2, 'Full name is required.').max(120),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'VIEWER']).default('EDITOR'),
});

export async function GET() {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  if (auth.error) return auth.error;

  const users = await prisma.adminUser.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      isActive: true,
      twoFactorEnabled: true,
      failedAttempts: true,
      lockoutUntil: true,
      lastLoginAt: true,
      lastLoginIp: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  if (auth.error) return auth.error;

  const parsed = await parseJsonBody(request, inviteAdminSchema);
  if (parsed.error) return parsed.error;

  if (parsed.data.role === 'SUPER_ADMIN' && auth.admin.role !== 'SUPER_ADMIN') {
    return NextResponse.json(
      { error: 'Only a Super Admin can invite another Super Admin.' },
      { status: 403 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) {
    if (existing.deletedAt !== null) {
      return NextResponse.json(
        {
          error:
            'This email belongs to a soft-deleted admin account. A Super Admin can restore or purge it from Deleted Records.',
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: 'An administrator account with this email already exists.' },
      { status: 409 }
    );
  }

  // Generate an unusable random password hash until the invitee activates via Resend link
  const randomPlaceholder = generateSecureToken(32);
  const passwordHash = await bcrypt.hash(randomPlaceholder, 10);
  const rawInviteToken = generateSecureToken(32);
  const tokenHash = sha256Hex(rawInviteToken);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const created = await prisma.adminUser.create({
    data: {
      email,
      fullName: parsed.data.fullName,
      role: parsed.data.role as AdminRole,
      passwordHash,
      isActive: true,
      resetTokens: {
        create: {
          tokenHash,
          expiresAt,
        },
      },
    },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      isActive: true,
      twoFactorEnabled: true,
      lastLoginAt: true,
      lastLoginIp: true,
      createdAt: true,
    },
  });

  const appUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const resetUrl = `${appUrl}/admin/reset-password?token=${rawInviteToken}`;

  const dispatch = await sendPasswordResetEmail({
    to: created.email,
    fullName: created.fullName,
    resetUrl,
    isInvite: true,
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'ADMIN_USER_INVITED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Invited ${created.email} as ${created.role} (${dispatch.mode})`,
  });

  return NextResponse.json({ user: created, deliveryMode: dispatch.mode }, { status: 201 });
}
