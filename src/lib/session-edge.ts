import { SignJWT, jwtVerify, type JWTPayload } from 'jose';

export const SESSION_COOKIE = 'phoennix_admin_session';
export const PENDING_2FA_COOKIE = 'phoennix_2fa_pending';
export const SETUP_2FA_COOKIE = 'phoennix_2fa_setup';

export type AdminRoleType = 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR' | 'VIEWER';

export interface AdminSessionPayload extends JWTPayload {
  sub: string;
  email: string;
  role: AdminRoleType;
  fullName: string;
  sv: number;
  purpose: 'admin_session';
}

export interface PendingTwoFactorPayload extends JWTPayload {
  sub: string;
  email: string;
  purpose: 'pending_2fa';
}

export interface SetupTwoFactorPayload extends JWTPayload {
  sub: string;
  encryptedSecret: string;
  purpose: 'setup_2fa';
}

function getSessionKey(): Uint8Array {
  const secret = process.env.AUTH_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('AUTH_SESSION_SECRET must be set and at least 32 characters.');
  }
  return new TextEncoder().encode(secret);
}

/** Signs a primary 8-hour admin session JWT (Edge and Node compatible). */
export async function signAdminSession(
  payload: Omit<AdminSessionPayload, 'purpose' | 'iat' | 'exp'>
): Promise<string> {
  return new SignJWT({ ...payload, purpose: 'admin_session' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(getSessionKey());
}

/** Verifies an admin session JWT without touching Node-only modules. */
export async function verifyAdminSession(token: string): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSessionKey(), {
      algorithms: ['HS256'],
    });
    if (
      payload.purpose !== 'admin_session' ||
      typeof payload.sub !== 'string' ||
      typeof payload.email !== 'string' ||
      typeof payload.fullName !== 'string' ||
      typeof payload.sv !== 'number' ||
      (payload.role !== 'SUPER_ADMIN' &&
        payload.role !== 'ADMIN' &&
        payload.role !== 'EDITOR' &&
        payload.role !== 'VIEWER')
    ) {
      return null;
    }
    return payload as AdminSessionPayload;
  } catch {
    return null;
  }
}

/** Signs a short-lived (5m) pending 2FA token after password verification succeeds. */
export async function signPendingTwoFactor(payload: { sub: string; email: string }): Promise<string> {
  return new SignJWT({ ...payload, purpose: 'pending_2fa' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(getSessionKey());
}

/** Verifies the short-lived pending 2FA cookie. */
export async function verifyPendingTwoFactor(token: string): Promise<PendingTwoFactorPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSessionKey(), {
      algorithms: ['HS256'],
    });
    if (
      payload.purpose !== 'pending_2fa' ||
      typeof payload.sub !== 'string' ||
      typeof payload.email !== 'string'
    ) {
      return null;
    }
    return payload as PendingTwoFactorPayload;
  } catch {
    return null;
  }
}

/** Signs a temporary (10m) cookie holding an encrypted TOTP secret during 2FA enrollment. */
export async function signSetupTwoFactor(payload: {
  sub: string;
  encryptedSecret: string;
}): Promise<string> {
  return new SignJWT({ ...payload, purpose: 'setup_2fa' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('10m')
    .sign(getSessionKey());
}

/** Verifies the temporary 2FA setup cookie. */
export async function verifySetupTwoFactor(token: string): Promise<SetupTwoFactorPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSessionKey(), {
      algorithms: ['HS256'],
    });
    if (
      payload.purpose !== 'setup_2fa' ||
      typeof payload.sub !== 'string' ||
      typeof payload.encryptedSecret !== 'string'
    ) {
      return null;
    }
    return payload as SetupTwoFactorPayload;
  } catch {
    return null;
  }
}

