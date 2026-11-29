import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import {
  clearAllAuthCookies,
  requireAdmin,
  setSessionCookie,
} from '@/lib/auth';
import { signAdminSession } from '@/lib/session-edge';
import {
  parseJsonBody,
  profileUpdateSchema,
  selfDeleteAccountSchema,
} from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  return NextResponse.json({ user: auth.admin });
}

export async function PUT(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const parsed = await parseJsonBody(request, profileUpdateSchema);
  if (parsed.error) return parsed.error;

  const data = parsed.data;
  const nextEmail = data.email.toLowerCase();

  if (nextEmail !== auth.admin.email.toLowerCase()) {
    const conflict = await prisma.adminUser.findUnique({ where: { email: nextEmail } });
    if (conflict && conflict.id !== auth.admin.id) {
      return NextResponse.json(
        { error: 'An administrator account with this email already exists.' },
        { status: 409 }
      );
    }
  }

  const updated = await prisma.adminUser.update({
    where: { id: auth.admin.id },
    data: {
      fullName: data.fullName,
      email: nextEmail,
      jobTitle: data.jobTitle,
      avatarUrl: data.avatarUrl,
      themePreference: data.themePreference,
      notifyNewLead: data.notifyNewLead,
      notifyContentPublished: data.notifyContentPublished,
    },
    select: {
      id: true,
      email: true,
      fullName: true,
      jobTitle: true,
      avatarUrl: true,
      themePreference: true,
      notifyNewLead: true,
      notifyContentPublished: true,
      role: true,
      twoFactorEnabled: true,
      sessionVersion: true,
      lastLoginAt: true,
      lastLoginIp: true,
    },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'ADMIN_PROFILE_UPDATED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Updated personal preferences (theme=${updated.themePreference}, notifyNewLead=${updated.notifyNewLead}, notifyContentPublished=${updated.notifyContentPublished})`,
  });

  const response = NextResponse.json({ user: updated });

  if (updated.fullName !== auth.admin.fullName || updated.email !== auth.admin.email) {
    const freshToken = await signAdminSession({
      sub: updated.id,
      email: updated.email,
      role: updated.role,
      fullName: updated.fullName,
      sv: updated.sessionVersion,
    });
    setSessionCookie(response, freshToken);
  }

  return response;
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const parsed = await parseJsonBody(request, selfDeleteAccountSchema);
  if (parsed.error) return parsed.error;

  if (parsed.data.confirmEmail.toLowerCase() !== auth.admin.email.toLowerCase()) {
    return NextResponse.json(
      { error: 'Confirmation email does not match your signed-in account.' },
      { status: 400 }
    );
  }

  const user = await prisma.adminUser.findUnique({ where: { id: auth.admin.id } });
  if (!user || user.deletedAt !== null) {
    return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
  }

  const passwordValid = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!passwordValid) {
    return NextResponse.json(
      { error: 'Current password is incorrect.' },
      { status: 401 }
    );
  }

  if (user.role === 'SUPER_ADMIN') {
    const remainingSuperAdmins = await prisma.adminUser.count({
      where: {
        role: 'SUPER_ADMIN',
        isActive: true,
        deletedAt: null,
        id: { not: user.id },
      },
    });
    if (remainingSuperAdmins === 0) {
      return NextResponse.json(
        {
          error:
            'You are the last active Super Admin. Promote or invite another Super Admin before deleting your account.',
        },
        { status: 400 }
      );
    }
  }

  await prisma.adminUser.update({
    where: { id: user.id },
    data: {
      deletedAt: new Date(),
      deletedBy: `${user.email} (self-deleted)`,
      isActive: false,
      sessionVersion: { increment: 1 },
    },
  });

  await logSecurityAudit({
    adminUserId: user.id,
    action: 'ADMIN_SELF_DELETED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Administrator ${user.email} deleted their own CMS account via Settings Danger Zone.`,
  });

  const response = NextResponse.json({ ok: true });
  clearAllAuthCookies(response);
  return response;
}

