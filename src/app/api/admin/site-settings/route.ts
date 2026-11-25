import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { DEFAULT_SITE_SETTINGS } from '@/lib/site-settings';
import { parseJsonBody, siteSettingsSchema } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const row = await prisma.siteSettings.findUnique({
    where: { id: 'default' },
  });

  return NextResponse.json({
    settings: row ?? DEFAULT_SITE_SETTINGS,
  });
}

export async function PUT(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  const parsed = await parseJsonBody(request, siteSettingsSchema);
  if (parsed.error) return parsed.error;

  const updated = await prisma.siteSettings.upsert({
    where: { id: 'default' },
    update: parsed.data,
    create: {
      id: 'default',
      ...parsed.data,
    },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'SITE_SETTINGS_UPDATED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Updated footer social links, email (${updated.contactEmail}), and operational details.`,
  });

  return NextResponse.json({ settings: updated });
}

