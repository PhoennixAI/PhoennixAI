import * as OTPAuth from 'otpauth';
import QRCode from 'qrcode';

const ISSUER = 'PhoennixAI CMS';

/** Creates a fresh TOTP secret, otpauth URI, and base64 QR code PNG data URL. */
export async function generateTotpEnrollment(email: string): Promise<{
  base32: string;
  uri: string;
  qrDataUrl: string;
}> {
  const secret = new OTPAuth.Secret({ size: 20 });
  const totp = new OTPAuth.TOTP({
    issuer: ISSUER,
    label: email,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret,
  });

  const uri = totp.toString();
  const qrDataUrl = await QRCode.toDataURL(uri, {
    margin: 2,
    width: 220,
    color: {
      dark: '#1e2224',
      light: '#ffffff',
    },
  });

  return {
    base32: secret.base32,
    uri,
    qrDataUrl,
  };
}

/** Validates a 6-digit RFC 6238 TOTP token with ±1 step (30s) clock skew tolerance. */
export function verifyTotpCode(base32Secret: string, code: string): boolean {
  const cleanCode = code.replace(/\s+/g, '').trim();
  if (!/^\d{6}$/.test(cleanCode)) {
    return false;
  }

  try {
    const totp = new OTPAuth.TOTP({
      issuer: ISSUER,
      label: 'admin',
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret: OTPAuth.Secret.fromBase32(base32Secret),
    });

    const delta = totp.validate({ token: cleanCode, window: 1 });
    return delta !== null;
  } catch {
    return false;
  }
}

