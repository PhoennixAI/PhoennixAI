import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { saveUploadedImage } from '@/lib/uploads';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

export async function POST(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  const saved = await saveUploadedImage(request, 'testimonials');
  if ('error' in saved) {
    return NextResponse.json({ error: saved.error }, { status: saved.status });
  }

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'TESTIMONIAL_AVATAR_UPLOADED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Uploaded testimonial avatar: ${saved.url}`,
  });

  return NextResponse.json({ url: saved.url }, { status: 201 });
}
