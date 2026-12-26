import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import type { AdminRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import {
  SESSION_COOKIE,
  PENDING_2FA_COOKIE,
  SETUP_2FA_COOKIE,
  verifyAdminSession,
  type AdminRoleType,
} from '@/lib/session-edge';

export type AdminThemePreference = 'LIGHT' | 'DARK' | 'SYSTEM';

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  fullName: string;
  jobTitle: string | null;
  avatarUrl: string | null;
  themePreference: AdminThemePreference;
  notifyNewLead: boolean;
  notifyContentPublished: boolean;
  role: AdminRoleType;
  twoFactorEnabled: boolean;
  sessionVersion: number;
  lastLoginAt: Date | null;
  lastLoginIp: string | null;
}

const COOKIE_BASE = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

/** Attaches the signed admin session HTTP-only cookie to a NextResponse. */
export function setSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(SESSION_COOKIE, token, {
    ...COOKIE_BASE,
    maxAge: 60 * 60 * 8, // 8 hours
  });
}

/** Attaches the short-lived pending-2FA HTTP-only cookie to a NextResponse. */
export function setPendingTwoFactorCookie(response: NextResponse, token: string): void {
  response.cookies.set(PENDING_2FA_COOKIE, token, {
    ...COOKIE_BASE,
    maxAge: 60 * 5, // 5 minutes
  });
}

/** Attaches the temporary TOTP enrollment secret cookie during 2FA setup. */
export function setSetupTwoFactorCookie(response: NextResponse, token: string): void {
  response.cookies.set(SETUP_2FA_COOKIE, token, {
    ...COOKIE_BASE,
    maxAge: 60 * 10, // 10 minutes
  });
}

/** Clears all administrative authentication cookies from a NextResponse. */
export function clearAllAuthCookies(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE, '', { ...COOKIE_BASE, maxAge: 0 });
  response.cookies.set(PENDING_2FA_COOKIE, '', { ...COOKIE_BASE, maxAge: 0 });
  response.cookies.set(SETUP_2FA_COOKIE, '', { ...COOKIE_BASE, maxAge: 0 });
}

/** Validates session cookie JWT + database active state + sessionVersion for server components & APIs. */
export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = await verifyAdminSession(token);
  if (!payload) return null;

  const user = await prisma.adminUser.findUnique({
    where: { id: payload.sub },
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
      isActive: true,
      deletedAt: true,
      sessionVersion: true,
      twoFactorEnabled: true,
      lastLoginAt: true,
      lastLoginIp: true,
    },
  });

  if (!user || !user.isActive || user.deletedAt !== null || user.sessionVersion !== payload.sv) {
    return null;
  }

  const rawTheme = user.themePreference?.toUpperCase();
  const themePreference: AdminThemePreference =
    rawTheme === 'LIGHT' || rawTheme === 'DARK' ? rawTheme : 'SYSTEM';

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    jobTitle: user.jobTitle,
    avatarUrl: user.avatarUrl,
    themePreference,
    notifyNewLead: user.notifyNewLead,
    notifyContentPublished: user.notifyContentPublished,
    role: user.role as AdminRoleType,
    twoFactorEnabled: user.twoFactorEnabled,
    sessionVersion: user.sessionVersion,
    lastLoginAt: user.lastLoginAt,
    lastLoginIp: user.lastLoginIp,
  };
}

/** Guard helper for `/api/admin/*` routes, returning structured 401/403 responses when unauthorized. */
export async function requireAdmin(
  allowedRoles?: AdminRole[]
): Promise<{ admin: AuthenticatedAdmin; error?: never } | { admin?: never; error: NextResponse }> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return {
      error: NextResponse.json(
        { error: 'Authentication required.' },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(admin.role as AdminRole)) {
    return {
      error: NextResponse.json(
        { error: 'Insufficient permissions for this operation.' },
        { status: 403 }
      ),
    };
  }

  return { admin };
}

