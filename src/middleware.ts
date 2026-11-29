import { NextResponse, type NextRequest } from 'next/server';
import {
  SESSION_COOKIE,
  PENDING_2FA_COOKIE,
  verifyAdminSession,
  verifyPendingTwoFactor,
} from '@/lib/session-edge';

const BLOCKED_REGISTRATION_PATHS = [
  '/admin/register',
  '/admin/signup',
  '/register',
  '/signup',
  '/api/auth/register',
  '/api/auth/signup',
];

function applySecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  return res;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Enforce Zero Public Registration Policy
  if (BLOCKED_REGISTRATION_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return applySecurityHeaders(
      new NextResponse('Not Found', { status: 404 })
    );
  }

  // Protect Admin API routes cleanly
  if (pathname.startsWith('/api/admin')) {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = token ? await verifyAdminSession(token) : null;
    if (!session) {
      return applySecurityHeaders(
        NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
      );
    }
    return applySecurityHeaders(NextResponse.next());
  }

  // Protect Admin Dashboard UI routes
  if (pathname.startsWith('/admin/dashboard')) {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = token ? await verifyAdminSession(token) : null;
    if (!session) {
      const loginUrl = new URL('/admin/login', request.url);
      return applySecurityHeaders(NextResponse.redirect(loginUrl));
    }
    return applySecurityHeaders(NextResponse.next());
  }

  // Protect Step 2 2FA screen unless pending cookie is valid
  if (pathname.startsWith('/admin/2fa')) {
    const pendingToken = request.cookies.get(PENDING_2FA_COOKIE)?.value;
    const pending = pendingToken ? await verifyPendingTwoFactor(pendingToken) : null;
    if (!pending) {
      const loginUrl = new URL('/admin/login', request.url);
      return applySecurityHeaders(NextResponse.redirect(loginUrl));
    }
    return applySecurityHeaders(NextResponse.next());
  }

  // Redirect already authenticated admins away from /admin/login
  if (pathname === '/admin/login') {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = token ? await verifyAdminSession(token) : null;
    if (session) {
      const dashUrl = new URL('/admin/dashboard', request.url);
      return applySecurityHeaders(NextResponse.redirect(dashUrl));
    }
  }

  if (pathname.startsWith('/admin') || pathname.startsWith('/api/auth')) {
    return applySecurityHeaders(NextResponse.next());
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/api/admin/:path*',
    '/api/auth/:path*',
    '/register',
    '/signup',
  ],
};

