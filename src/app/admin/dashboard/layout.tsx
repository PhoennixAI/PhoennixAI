import React from 'react';
import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DEFAULT_WORKSPACE_SETTINGS } from '@/lib/site-settings';
import AdminDashboardClient from '@/components/admin/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect('/admin/login');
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

  return (
    <AdminDashboardClient
      initialUser={{
        id: admin.id,
        email: admin.email,
        fullName: admin.fullName,
        jobTitle: admin.jobTitle,
        avatarUrl: admin.avatarUrl,
        themePreference: admin.themePreference,
        notifyNewLead: admin.notifyNewLead,
        notifyContentPublished: admin.notifyContentPublished,
        role: admin.role,
        twoFactorEnabled: admin.twoFactorEnabled,
      }}
      initialWorkspace={{
        workspaceName: settings?.workspaceName ?? DEFAULT_WORKSPACE_SETTINGS.workspaceName,
        workspaceIconUrl:
          settings?.workspaceIconUrl ?? DEFAULT_WORKSPACE_SETTINGS.workspaceIconUrl,
        enforceTwoFactor:
          settings?.enforceTwoFactor ?? DEFAULT_WORKSPACE_SETTINGS.enforceTwoFactor,
      }}
    >
      {children}
    </AdminDashboardClient>
  );
}
