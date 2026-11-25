import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { saveUploadedImage } from '@/lib/uploads';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const saved = await saveUploadedImage(request, 'avatars');
  if ('error' in saved) {
    return NextResponse.json({ error: saved.error }, { status: saved.status });
  }

  await prisma.adminUser.update({
    where: { id: auth.admin.id },
    data: { avatarUrl: saved.url },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'ADMIN_AVATAR_UPLOADED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Uploaded profile avatar (${saved.url})`,
  });

  return NextResponse.json({ avatarUrl: saved.url }, { status: 201 });
}

