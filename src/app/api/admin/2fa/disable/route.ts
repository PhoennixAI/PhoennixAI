import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { consumeBackupCode, decryptSecret } from '@/lib/crypto';
import { verifyTotpCode } from '@/lib/totp';
import { parseJsonBody } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

const disableSchema = z.object({
  password: z.string().min(1, 'Current passphrase is required.'),
  code: z.string().trim().min(6, 'Authenticator or backup code is required.').max(16),
});

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const settings = await prisma.siteSettings
    .findUnique({
      where: { id: 'default' },
      select: { enforceTwoFactor: true },
    })
    .catch(() => null);
  if (settings?.enforceTwoFactor) {
    return NextResponse.json(
      {
        error:
          'Two-Factor Authentication is enforced across this workspace and cannot be disabled.',
      },
      { status: 403 }
    );
  }

  const parsed = await parseJsonBody(request, disableSchema);
  if (parsed.error) return parsed.error;

  const user = await prisma.adminUser.findUnique({
    where: { id: auth.admin.id },
  });
  if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
    return NextResponse.json({ error: '2FA is not currently enabled.' }, { status: 400 });
  }

  const passwordValid = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!passwordValid) {
    return NextResponse.json({ error: 'Current passphrase is incorrect.' }, { status: 401 });
  }

  const secretBase32 = decryptSecret(user.twoFactorSecret);
  let codeValid = verifyTotpCode(secretBase32, parsed.data.code);
  if (!codeValid) {
    const backup = await consumeBackupCode(parsed.data.code, user.backupCodes);
    codeValid = backup.valid;
  }

  if (!codeValid) {
    return NextResponse.json({ error: 'Invalid authenticator or backup code.' }, { status: 401 });
  }

  await prisma.adminUser.update({
    where: { id: user.id },
    data: {
      twoFactorEnabled: false,
      twoFactorSecret: null,
      backupCodes: null,
    },
  });

  await logSecurityAudit({
    adminUserId: user.id,
    action: '2FA_DISABLED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: 'TOTP Two-Factor Authentication disabled after password + OTP verification.',
  });

  return NextResponse.json({ ok: true });
}

