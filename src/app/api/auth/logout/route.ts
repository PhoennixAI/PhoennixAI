import { NextResponse } from 'next/server';
import { clearAllAuthCookies, getAuthenticatedAdmin } from '@/lib/auth';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (admin) {
    await logSecurityAudit({
      adminUserId: admin.id,
      action: 'LOGOUT',
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      details: `Session terminated for ${admin.email}`,
    });
  }

  const response = NextResponse.json({ ok: true });
  clearAllAuthCookies(response);
  return response;
}

