import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdmin, setSessionCookie } from '@/lib/auth';
import { parseJsonBody } from '@/lib/validation';
import { signAdminSession, type AdminRoleType } from '@/lib/session-edge';
import {
  getClientIp,
  getUserAgent,
  logSecurityAudit,
  validatePasswordStrength,
} from '@/lib/security';

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current passphrase is required.'),
  newPassword: z.string().min(12, 'New passphrase must be at least 12 characters.').max(200),
});

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const parsed = await parseJsonBody(request, changePasswordSchema);
  if (parsed.error) return parsed.error;

  const strength = validatePasswordStrength(parsed.data.newPassword);
  if (!strength.valid) {
    return NextResponse.json({ error: strength.message }, { status: 400 });
  }

  const user = await prisma.adminUser.findUnique({ where: { id: auth.admin.id } });
  if (!user) {
    return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
  }

  const validCurrent = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!validCurrent) {
    return NextResponse.json({ error: 'Current passphrase is incorrect.' }, { status: 401 });
  }

  const newHash = await bcrypt.hash(parsed.data.newPassword, 12);
  const updated = await prisma.adminUser.update({
    where: { id: user.id },
    data: {
      passwordHash: newHash,
      sessionVersion: { increment: 1 },
    },
  });

  await logSecurityAudit({
    adminUserId: user.id,
    action: 'PASSWORD_CHANGED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: 'Passphrase updated by administrator; prior sessions invalidated.',
  });

  const newToken = await signAdminSession({
    sub: updated.id,
    email: updated.email,
    role: updated.role as AdminRoleType,
    fullName: updated.fullName,
    sv: updated.sessionVersion,
  });

  const response = NextResponse.json({ ok: true });
  setSessionCookie(response, newToken);
  return response;
}

