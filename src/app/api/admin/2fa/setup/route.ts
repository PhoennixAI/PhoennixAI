import { NextResponse } from 'next/server';
import { requireAdmin, setSetupTwoFactorCookie } from '@/lib/auth';
import { encryptSecret } from '@/lib/crypto';
import { generateTotpEnrollment } from '@/lib/totp';
import { signSetupTwoFactor } from '@/lib/session-edge';

export async function POST() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const enrollment = await generateTotpEnrollment(auth.admin.email);
  const encryptedSecret = encryptSecret(enrollment.base32);
  const setupToken = await signSetupTwoFactor({
    sub: auth.admin.id,
    encryptedSecret,
  });

  const response = NextResponse.json({
    qrDataUrl: enrollment.qrDataUrl,
    manualKey: enrollment.base32,
  });
  setSetupTwoFactorCookie(response, setupToken);
  return response;
}

