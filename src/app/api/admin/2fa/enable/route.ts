import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import {
  decryptSecret,
  generateBackupCodes,
  hashBackupCodes,
} from '@/lib/crypto';
import { verifyTotpCode } from '@/lib/totp';
import { SETUP_2FA_COOKIE, verifySetupTwoFactor } from '@/lib/session-edge';
import { parseJsonBody } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

const enableSchema = z.object({
  code: z.string().trim().min(6, 'Enter the 6-digit code from your authenticator app.').max(12),
});

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const cookieStore = await cookies();
  const setupToken = cookieStore.get(SETUP_2FA_COOKIE)?.value;
  const setup = setupToken ? await verifySetupTwoFactor(setupToken) : null;

  if (!setup || setup.sub !== auth.admin.id) {
    return NextResponse.json(
      { error: '2FA enrollment session expired. Please generate a new QR code.' },
      { status: 400 }
    );
  }

  const parsed = await parseJsonBody(request, enableSchema);
  if (parsed.error) return parsed.error;

  const base32Secret = decryptSecret(setup.encryptedSecret);
  if (!verifyTotpCode(base32Secret, parsed.data.code)) {
    return NextResponse.json(
      { error: 'Verification code did not match. Ensure your device clock is synchronized.' },
      { status: 400 }
    );
  }

  const backupCodes = generateBackupCodes(8);
  const backupCodesHashJson = await hashBackupCodes(backupCodes);

  await prisma.adminUser.update({
    where: { id: auth.admin.id },
    data: {
      twoFactorEnabled: true,
      twoFactorSecret: setup.encryptedSecret,
      backupCodes: backupCodesHashJson,
    },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: '2FA_ENABLED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: 'TOTP 2FA enabled and 8 single-use recovery backup codes generated.',
  });

  const response = NextResponse.json({
    ok: true,
    backupCodes,
  });
  response.cookies.set(SETUP_2FA_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}

