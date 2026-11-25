import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { saveUploadedImage } from '@/lib/uploads';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

export async function POST(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  if (auth.error) return auth.error;

  const saved = await saveUploadedImage(request, 'branding');
  if ('error' in saved) {
    return NextResponse.json({ error: saved.error }, { status: saved.status });
  }

  await prisma.siteSettings.upsert({
    where: { id: 'default' },
    update: { workspaceIconUrl: saved.url },
    create: { id: 'default', workspaceIconUrl: saved.url },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'WORKSPACE_ICON_UPLOADED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Updated CMS workspace icon (${saved.url})`,
  });

  return NextResponse.json({ workspaceIconUrl: saved.url }, { status: 201 });
}

