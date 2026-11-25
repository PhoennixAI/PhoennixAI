import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { DEFAULT_WORKSPACE_SETTINGS } from '@/lib/site-settings';

export type GoogleSheetsSyncResult = {
  synced: boolean;
  mode: 'webhook' | 'service_account' | 'disabled' | 'unconfigured' | 'error';
  sheetTab: string;
  detail?: string;
};

interface ResolvedSheetsConfig {
  mode: 'AUTO' | 'WEBHOOK' | 'SERVICE_ACCOUNT' | 'DISABLED';
  webhookUrl: string;
  spreadsheetId: string;
  serviceAccountEmail: string;
  serviceAccountPrivateKey: string;
  subscribersTab: string;
  contactTab: string;
}

let cachedToken: { accessToken: string; expiresAtMs: number; cacheKey: string } | null = null;

export const GOOGLE_APPS_SCRIPT_TEMPLATE = `function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var tabName = payload.sheetName || "Sheet1";
    var sheet = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
    if (sheet.getLastRow() === 0 && Array.isArray(payload.headers)) {
      sheet.appendRow(payload.headers);
    }
    if (Array.isArray(payload.row)) {
      sheet.appendRow(payload.row);
    }
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, sheet: tabName }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

async function resolveSheetsConfig(): Promise<ResolvedSheetsConfig> {
  const row = await prisma.siteSettings
    .findUnique({
      where: { id: 'default' },
      select: {
        googleSheetsMode: true,
        googleSheetWebhookUrl: true,
        googleSpreadsheetId: true,
        googleSheetSubscribersTab: true,
        googleSheetContactTab: true,
      },
    })
    .catch(() => null);

  const rawMode = (row?.googleSheetsMode || DEFAULT_WORKSPACE_SETTINGS.googleSheetsMode).toUpperCase();
  const mode: ResolvedSheetsConfig['mode'] =
    rawMode === 'WEBHOOK' || rawMode === 'SERVICE_ACCOUNT' || rawMode === 'DISABLED'
      ? rawMode
      : 'AUTO';

  return {
    mode,
    webhookUrl: (row?.googleSheetWebhookUrl || process.env.GOOGLE_SHEET_WEBHOOK_URL || '').trim(),
    spreadsheetId: (row?.googleSpreadsheetId || process.env.GOOGLE_SPREADSHEET_ID || '').trim(),
    serviceAccountEmail: (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '').trim(),
    serviceAccountPrivateKey: (process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY || '')
      .replace(/\\n/g, '\n')
      .trim(),
    subscribersTab: (
      row?.googleSheetSubscribersTab ||
      process.env.GOOGLE_SHEET_SUBSCRIBERS_TAB ||
      DEFAULT_WORKSPACE_SETTINGS.googleSheetSubscribersTab
    ).trim(),
    contactTab: (
      row?.googleSheetContactTab ||
      process.env.GOOGLE_SHEET_CONTACT_TAB ||
      DEFAULT_WORKSPACE_SETTINGS.googleSheetContactTab
    ).trim(),
  };
}

async function getGoogleAccessToken(email: string, privateKey: string): Promise<string> {
  const cacheKey = `${email}:${crypto.createHash('sha256').update(privateKey).digest('hex').slice(0, 12)}`;
  if (cachedToken && cachedToken.cacheKey === cacheKey && Date.now() < cachedToken.expiresAtMs - 60_000) {
    return cachedToken.accessToken;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: email,
      scope: 'https://www.googleapis.com/auth/spreadsheets',
      aud: 'https://oauth2.googleapis.com/token',
      iat: nowSec,
      exp: nowSec + 3600,
    })
  );

  const signingInput = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = base64UrlEncode(signer.sign(privateKey));
  const assertion = `${signingInput}.${signature}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }).toString(),
    signal: AbortSignal.timeout(10_000),
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text().catch(() => '');
    throw new Error(`Google OAuth token exchange failed (${tokenRes.status}): ${errText.slice(0, 200)}`);
  }

  const tokenData = (await tokenRes.json()) as { access_token?: string; expires_in?: number };
  if (!tokenData.access_token) {
    throw new Error('Google OAuth response did not include an access_token.');
  }

  cachedToken = {
    accessToken: tokenData.access_token,
    expiresAtMs: Date.now() + (tokenData.expires_in ?? 3600) * 1000,
    cacheKey,
  };
  return tokenData.access_token;
}

async function appendViaWebhook(params: {
  webhookUrl: string;
  sheetName: string;
  eventType: string;
  referenceCode: string;
  headers: string[];
  row: string[];
  record: Record<string, unknown>;
}): Promise<void> {
  const res = await fetch(params.webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    redirect: 'follow',
    body: JSON.stringify({
      sheetName: params.sheetName,
      eventType: params.eventType,
      timestamp: new Date().toISOString(),
      referenceCode: params.referenceCode,
      headers: params.headers,
      row: params.row,
      record: params.record,
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Webhook responded HTTP ${res.status}: ${text.slice(0, 200)}`);
  }
}

async function ensureSheetTabAndHeaders(params: {
  token: string;
  spreadsheetId: string;
  sheetName: string;
  headers: string[];
}): Promise<void> {
  const metaRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      params.spreadsheetId
    )}?fields=sheets.properties.title`,
    {
      headers: { Authorization: `Bearer ${params.token}` },
      signal: AbortSignal.timeout(10_000),
    }
  );

  if (!metaRes.ok) {
    const errText = await metaRes.text().catch(() => '');
    throw new Error(`Google Sheets metadata check failed (${metaRes.status}): ${errText.slice(0, 200)}`);
  }

  const meta = (await metaRes.json()) as {
    sheets?: { properties?: { title?: string } }[];
  };
  const existingTitles = new Set(
    (meta.sheets || []).map((s) => s.properties?.title).filter((t): t is string => Boolean(t))
  );

  if (!existingTitles.has(params.sheetName)) {
    await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        params.spreadsheetId
      )}:batchUpdate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${params.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [{ addSheet: { properties: { title: params.sheetName } } }],
        }),
        signal: AbortSignal.timeout(10_000),
      }
    );

    await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        params.spreadsheetId
      )}/values/${encodeURIComponent(`${params.sheetName}!A1`)}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${params.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [params.headers] }),
        signal: AbortSignal.timeout(10_000),
      }
    );
  }
}

async function appendViaServiceAccount(params: {
  cfg: ResolvedSheetsConfig;
  sheetName: string;
  headers: string[];
  row: string[];
}): Promise<void> {
  const token = await getGoogleAccessToken(
    params.cfg.serviceAccountEmail,
    params.cfg.serviceAccountPrivateKey
  );

  await ensureSheetTabAndHeaders({
    token,
    spreadsheetId: params.cfg.spreadsheetId,
    sheetName: params.sheetName,
    headers: params.headers,
  });

  const range = `${params.sheetName}!A1`;
  const appendRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      params.cfg.spreadsheetId
    )}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: [params.row] }),
      signal: AbortSignal.timeout(10_000),
    }
  );

  if (!appendRes.ok) {
    const errText = await appendRes.text().catch(() => '');
    throw new Error(`Google Sheets append failed (${appendRes.status}): ${errText.slice(0, 200)}`);
  }
}

async function appendRowToSystemSheet(params: {
  target: 'subscribers' | 'contacts';
  eventType: string;
  referenceCode: string;
  headers: string[];
  row: string[];
  record: Record<string, unknown>;
}): Promise<GoogleSheetsSyncResult> {
  const cfg = await resolveSheetsConfig();
  const sheetTab = params.target === 'subscribers' ? cfg.subscribersTab : cfg.contactTab;

  if (cfg.mode === 'DISABLED') {
    return { synced: false, mode: 'disabled', sheetTab };
  }

  const hasWebhook = Boolean(cfg.webhookUrl);
  const hasServiceAccount = Boolean(
    cfg.spreadsheetId && cfg.serviceAccountEmail && cfg.serviceAccountPrivateKey
  );

  const selectedMode: 'webhook' | 'service_account' | 'unconfigured' =
    cfg.mode === 'WEBHOOK'
      ? hasWebhook
        ? 'webhook'
        : 'unconfigured'
      : cfg.mode === 'SERVICE_ACCOUNT'
      ? hasServiceAccount
        ? 'service_account'
        : 'unconfigured'
      : hasWebhook
      ? 'webhook'
      : hasServiceAccount
      ? 'service_account'
      : 'unconfigured';

  if (selectedMode === 'unconfigured') {
    console.warn(
      `[google-sheets-fallback] Tab="${sheetTab}" Ref=${params.referenceCode} Row=${JSON.stringify(
        params.row
      )} (Configure Webhook URL or Service Account in Settings or .env)`
    );
    return { synced: false, mode: 'unconfigured', sheetTab };
  }

  try {
    if (selectedMode === 'webhook') {
      await appendViaWebhook({
        webhookUrl: cfg.webhookUrl,
        sheetName: sheetTab,
        eventType: params.eventType,
        referenceCode: params.referenceCode,
        headers: params.headers,
        row: params.row,
        record: params.record,
      });
    } else {
      await appendViaServiceAccount({
        cfg,
        sheetName: sheetTab,
        headers: params.headers,
        row: params.row,
      });
    }

    return { synced: true, mode: selectedMode, sheetTab };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown Google Sheets sync failure';
    console.error(`[google-sheets] Failed to sync ${params.eventType} to "${sheetTab}":`, message);
    return {
      synced: false,
      mode: 'error',
      sheetTab,
      detail: message,
    };
  }
}

/** Appends an article or newsletter subscriber to the configured system Google Sheet tab. */
export async function appendSubscriberToGoogleSheet(params: {
  referenceCode: string;
  email: string;
  sourcePage: string;
  category: string;
  subscribedAt?: Date;
}): Promise<GoogleSheetsSyncResult> {
  const ts = (params.subscribedAt ?? new Date()).toISOString();
  return appendRowToSystemSheet({
    target: 'subscribers',
    eventType: 'SUBSCRIBER',
    referenceCode: params.referenceCode,
    headers: ['Timestamp (UTC)', 'Reference Code', 'Email', 'Category', 'Source Page'],
    row: [ts, params.referenceCode, params.email, params.category, params.sourcePage],
    record: {
      timestamp: ts,
      referenceCode: params.referenceCode,
      email: params.email,
      category: params.category,
      sourcePage: params.sourcePage,
    },
  });
}

/** Appends an About Us / Contact enquiry to the configured system Google Sheet tab. */
export async function appendContactToGoogleSheet(params: {
  referenceCode: string;
  fullName: string;
  email: string;
  enquiryType: string;
  message: string;
  sourcePage: string;
  submittedAt?: Date;
}): Promise<GoogleSheetsSyncResult> {
  const ts = (params.submittedAt ?? new Date()).toISOString();
  return appendRowToSystemSheet({
    target: 'contacts',
    eventType: 'ABOUT_CONTACT',
    referenceCode: params.referenceCode,
    headers: [
      'Timestamp (UTC)',
      'Reference Code',
      'Full Name',
      'Email',
      'Enquiry Type',
      'Message',
      'Source Page',
    ],
    row: [
      ts,
      params.referenceCode,
      params.fullName,
      params.email,
      params.enquiryType,
      params.message,
      params.sourcePage,
    ],
    record: {
      timestamp: ts,
      referenceCode: params.referenceCode,
      fullName: params.fullName,
      email: params.email,
      enquiryType: params.enquiryType,
      message: params.message,
      sourcePage: params.sourcePage,
    },
  });
}

/** Tests the active system Google Sheet connectivity without inserting junk production rows. */
export async function testGoogleSheetsConnection(): Promise<{
  ok: boolean;
  mode: string;
  message: string;
}> {
  const cfg = await resolveSheetsConfig();

  if (cfg.mode === 'DISABLED') {
    return {
      ok: false,
      mode: 'disabled',
      message: 'Google Sheets sync is currently set to DISABLED.',
    };
  }

  const hasWebhook = Boolean(cfg.webhookUrl);
  const hasServiceAccount = Boolean(
    cfg.spreadsheetId && cfg.serviceAccountEmail && cfg.serviceAccountPrivateKey
  );

  const preferWebhook =
    cfg.mode === 'WEBHOOK' || (cfg.mode === 'AUTO' && hasWebhook);
  const preferServiceAccount =
    cfg.mode === 'SERVICE_ACCOUNT' || (cfg.mode === 'AUTO' && !hasWebhook && hasServiceAccount);

  if (preferWebhook) {
    if (!hasWebhook) {
      return {
        ok: false,
        mode: 'unconfigured',
        message: 'WEBHOOK mode selected, but no Apps Script Webhook URL is set.',
      };
    }
    try {
      const res = await fetch(cfg.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        redirect: 'follow',
        body: JSON.stringify({
          eventType: 'HEALTH_CHECK',
          timestamp: new Date().toISOString(),
          sheetName: cfg.subscribersTab,
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) {
        return {
          ok: false,
          mode: 'webhook',
          message: `Webhook endpoint returned HTTP ${res.status}.`,
        };
      }
      return {
        ok: true,
        mode: 'webhook',
        message: `Connected cleanly to Google Apps Script Webhook (Tabs: "${cfg.subscribersTab}", "${cfg.contactTab}").`,
      };
    } catch (err) {
      return {
        ok: false,
        mode: 'webhook',
        message: err instanceof Error ? err.message : 'Network error reaching Webhook URL.',
      };
    }
  }

  if (preferServiceAccount) {
    if (!hasServiceAccount) {
      return {
        ok: false,
        mode: 'unconfigured',
        message:
          'Service Account credentials in .env or Spreadsheet ID are incomplete.',
      };
    }
    try {
      const token = await getGoogleAccessToken(
        cfg.serviceAccountEmail,
        cfg.serviceAccountPrivateKey
      );
      const metaRes = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
          cfg.spreadsheetId
        )}?fields=properties.title,sheets.properties.title`,
        {
          headers: { Authorization: `Bearer ${token}` },
          signal: AbortSignal.timeout(10_000),
        }
      );
      if (!metaRes.ok) {
        const text = await metaRes.text().catch(() => '');
        return {
          ok: false,
          mode: 'service_account',
          message: `Google Sheets API error (${metaRes.status}): ${text.slice(0, 180)}`,
        };
      }
      const meta = (await metaRes.json()) as {
        properties?: { title?: string };
        sheets?: { properties?: { title?: string } }[];
      };
      const docTitle = meta.properties?.title || cfg.spreadsheetId;
      const tabCount = meta.sheets?.length ?? 0;
      return {
        ok: true,
        mode: 'service_account',
        message: `Authenticated to spreadsheet "${docTitle}" (${tabCount} sheet tabs visible).`,
      };
    } catch (err) {
      return {
        ok: false,
        mode: 'service_account',
        message: err instanceof Error ? err.message : 'OAuth / Sheets API failure.',
      };
    }
  }

  return {
    ok: false,
    mode: 'unconfigured',
    message:
      'Neither an Apps Script Webhook URL nor a Service Account Spreadsheet ID is configured yet.',
  };
}

