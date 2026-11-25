import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { DEFAULT_WORKSPACE_SETTINGS } from '@/lib/site-settings';
import { parseJsonBody, workspaceSettingsSchema } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { GOOGLE_APPS_SCRIPT_TEMPLATE } from '@/lib/google-sheets';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const row = await prisma.siteSettings.findUnique({ where: { id: 'default' } });
  const isPrivileged = auth.admin.role === 'SUPER_ADMIN' || auth.admin.role === 'ADMIN';

  const workspace = {
    workspaceName: row?.workspaceName ?? DEFAULT_WORKSPACE_SETTINGS.workspaceName,
    workspaceIconUrl: row?.workspaceIconUrl ?? DEFAULT_WORKSPACE_SETTINGS.workspaceIconUrl,
    enforceTwoFactor: row?.enforceTwoFactor ?? DEFAULT_WORKSPACE_SETTINGS.enforceTwoFactor,
  };

  if (!isPrivileged) {
    return NextResponse.json({ workspace });
  }

  return NextResponse.json({
    workspace: {
      ...workspace,
      googleSheetsMode: row?.googleSheetsMode ?? DEFAULT_WORKSPACE_SETTINGS.googleSheetsMode,
      googleSheetWebhookUrl:
        row?.googleSheetWebhookUrl || process.env.GOOGLE_SHEET_WEBHOOK_URL || '',
      googleSpreadsheetId:
        row?.googleSpreadsheetId || process.env.GOOGLE_SPREADSHEET_ID || '',
      googleSheetSubscribersTab:
        row?.googleSheetSubscribersTab ||
        process.env.GOOGLE_SHEET_SUBSCRIBERS_TAB ||
        DEFAULT_WORKSPACE_SETTINGS.googleSheetSubscribersTab,
      googleSheetContactTab:
        row?.googleSheetContactTab ||
        process.env.GOOGLE_SHEET_CONTACT_TAB ||
        DEFAULT_WORKSPACE_SETTINGS.googleSheetContactTab,
    },
    serviceAccountConfigured: Boolean(
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() &&
        process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim()
    ),
    appsScriptTemplate: GOOGLE_APPS_SCRIPT_TEMPLATE,
  });
}

export async function PUT(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  if (auth.error) return auth.error;

  const parsed = await parseJsonBody(request, workspaceSettingsSchema);
  if (parsed.error) return parsed.error;

  const prev = await prisma.siteSettings.findUnique({
    where: { id: 'default' },
    select: { enforceTwoFactor: true },
  });

  const data = parsed.data;
  const updated = await prisma.siteSettings.upsert({
    where: { id: 'default' },
    update: {
      workspaceName: data.workspaceName,
      workspaceIconUrl: data.workspaceIconUrl,
      enforceTwoFactor: data.enforceTwoFactor,
      googleSheetsMode: data.googleSheetsMode,
      googleSheetWebhookUrl: data.googleSheetWebhookUrl,
      googleSpreadsheetId: data.googleSpreadsheetId,
      googleSheetSubscribersTab: data.googleSheetSubscribersTab,
      googleSheetContactTab: data.googleSheetContactTab,
    },
    create: {
      id: 'default',
      workspaceName: data.workspaceName,
      workspaceIconUrl: data.workspaceIconUrl,
      enforceTwoFactor: data.enforceTwoFactor,
      googleSheetsMode: data.googleSheetsMode,
      googleSheetWebhookUrl: data.googleSheetWebhookUrl,
      googleSpreadsheetId: data.googleSpreadsheetId,
      googleSheetSubscribersTab: data.googleSheetSubscribersTab,
      googleSheetContactTab: data.googleSheetContactTab,
    },
  });

  const ipAddress = getClientIp(request);
  const userAgent = getUserAgent(request);

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'WORKSPACE_SETTINGS_UPDATED',
    ipAddress,
    userAgent,
    details: `Updated workspace "${updated.workspaceName}", Sheets mode=${updated.googleSheetsMode}, Enforce2FA=${updated.enforceTwoFactor}`,
  });

  if (prev && prev.enforceTwoFactor !== updated.enforceTwoFactor) {
    await logSecurityAudit({
      adminUserId: auth.admin.id,
      action: 'TWO_FACTOR_ENFORCEMENT_CHANGED',
      ipAddress,
      userAgent,
      details: `Workspace 2FA enforcement ${updated.enforceTwoFactor ? 'ENABLED' : 'DISABLED'}.`,
    });
  }

  return NextResponse.json({
    workspace: {
      workspaceName: updated.workspaceName,
      workspaceIconUrl: updated.workspaceIconUrl,
      enforceTwoFactor: updated.enforceTwoFactor,
      googleSheetsMode: updated.googleSheetsMode,
      googleSheetWebhookUrl: updated.googleSheetWebhookUrl,
      googleSpreadsheetId: updated.googleSpreadsheetId,
      googleSheetSubscribersTab: updated.googleSheetSubscribersTab,
      googleSheetContactTab: updated.googleSheetContactTab,
    },
  });
}

