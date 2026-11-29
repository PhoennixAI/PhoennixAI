import { NextResponse } from 'next/server';
import { AdminRole } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { parseJsonBody } from '@/lib/validation';
import { generateSecureToken, sha256Hex } from '@/lib/crypto';
import { sendPasswordResetEmail } from '@/lib/email';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

const updateUserSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'VIEWER']).optional(),
  revokeSessions: z.boolean().optional(),
  resendInvite: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (id === auth.admin.id) {
    return NextResponse.json(
      { error: 'Modify your own account state safely via profile or another Super Admin.' },
      { status: 400 }
    );
  }

  const parsed = await parseJsonBody(request, updateUserSchema);
  if (parsed.error) return parsed.error;

  const existing = await prisma.adminUser.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'Administrator not found.' }, { status: 404 });
  }

  if (
    auth.admin.role !== 'SUPER_ADMIN' &&
    (existing.role === 'SUPER_ADMIN' || parsed.data.role === 'SUPER_ADMIN')
  ) {
    return NextResponse.json(
      { error: 'Only a Super Admin can modify or assign the Super Admin role.' },
      { status: 403 }
    );
  }

  const ipAddress = getClientIp(request);
  const userAgent = getUserAgent(request);

  if (parsed.data.resendInvite) {
    const rawInviteToken = generateSecureToken(32);
    const tokenHash = sha256Hex(rawInviteToken);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await prisma.$transaction([
      prisma.passwordResetToken.updateMany({
        where: { adminUserId: existing.id, usedAt: null },
        data: { usedAt: new Date() },
      }),
      prisma.passwordResetToken.create({
        data: {
          tokenHash,
          adminUserId: existing.id,
          expiresAt,
        },
      }),
    ]);

    const appUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
    const resetUrl = `${appUrl}/admin/reset-password?token=${rawInviteToken}`;

    await sendPasswordResetEmail({
      to: existing.email,
      fullName: existing.fullName,
      resetUrl,
      isInvite: true,
    });

    await logSecurityAudit({
      adminUserId: auth.admin.id,
      action: 'ADMIN_INVITE_RESENT',
      ipAddress,
      userAgent,
      details: `Re-sent onboarding activation link to ${existing.email}`,
    });
  }

  const updated = await prisma.adminUser.update({
    where: { id },
    data: {
      ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
      ...(parsed.data.role ? { role: parsed.data.role as AdminRole } : {}),
      ...(parsed.data.revokeSessions || parsed.data.isActive === false
        ? { sessionVersion: { increment: 1 } }
        : {}),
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

  if (
    parsed.data.isActive !== undefined ||
    parsed.data.role !== undefined ||
    parsed.data.revokeSessions
  ) {
    await logSecurityAudit({
      adminUserId: auth.admin.id,
      action: 'ADMIN_USER_UPDATED',
      ipAddress,
      userAgent,
      details: `Updated admin ${updated.email}: ${JSON.stringify(parsed.data)}`,
    });
  }

  return NextResponse.json({ user: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (id === auth.admin.id) {
    return NextResponse.json(
      { error: 'You cannot delete your own active session account.' },
      { status: 400 }
    );
  }

  const existing = await prisma.adminUser.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'Administrator not found.' }, { status: 404 });
  }

  if (auth.admin.role !== 'SUPER_ADMIN' && existing.role === 'SUPER_ADMIN') {
    return NextResponse.json(
      { error: 'Only a Super Admin can remove a Super Admin account.' },
      { status: 403 }
    );
  }

  await prisma.adminUser.update({
    where: { id },
    data: {
      deletedAt: new Date(),
      deletedBy: auth.admin.email,
      isActive: false,
      sessionVersion: { increment: 1 },
    },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'ADMIN_USER_SOFT_DELETED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Soft-deleted admin ${existing.email} (${existing.role})`,
  });

  return NextResponse.json({ ok: true });
}
