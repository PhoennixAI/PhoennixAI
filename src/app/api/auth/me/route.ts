import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DEFAULT_WORKSPACE_SETTINGS } from '@/lib/site-settings';

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const settings = await prisma.siteSettings
    .findUnique({
      where: { id: 'default' },
      select: {
        workspaceName: true,
        workspaceIconUrl: true,
        enforceTwoFactor: true,
      },
    })
    .catch(() => null);

  return NextResponse.json({
    user: admin,
    workspace: {
      workspaceName: settings?.workspaceName ?? DEFAULT_WORKSPACE_SETTINGS.workspaceName,
      workspaceIconUrl: settings?.workspaceIconUrl ?? DEFAULT_WORKSPACE_SETTINGS.workspaceIconUrl,
      enforceTwoFactor: settings?.enforceTwoFactor ?? DEFAULT_WORKSPACE_SETTINGS.enforceTwoFactor,
    },
  });
}
