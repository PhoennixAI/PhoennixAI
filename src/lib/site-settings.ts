export interface SiteSettingsData {
  instagramUrl: string;
  linkedinUrl: string;
  facebookUrl: string;
  twitterUrl: string;
  pinterestUrl: string;
  contactEmail: string;
  officeAddress: string;
  registeredAddress: string;
  operationalHours: string;
  responseProtocol: string;
}

export interface WorkspaceSettingsData {
  workspaceName: string;
  workspaceIconUrl: string;
  enforceTwoFactor: boolean;
  googleSheetsMode: 'AUTO' | 'WEBHOOK' | 'SERVICE_ACCOUNT' | 'DISABLED';
  googleSheetWebhookUrl: string;
  googleSpreadsheetId: string;
  googleSheetSubscribersTab: string;
  googleSheetContactTab: string;
}

export interface WorkspacePublicData {
  workspaceName: string;
  workspaceIconUrl: string;
  enforceTwoFactor: boolean;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  instagramUrl: '',
  linkedinUrl: '',
  facebookUrl: '',
  twitterUrl: '',
  pinterestUrl: '',
  contactEmail: 'info@phoennixai.com',
  officeAddress: '58 Peregrine Road, Essex, IG6 3SZ',
  registeredAddress: '58 Peregrine Road, Ilford, England, IG6 3SZ',
  operationalHours: '08:00 – 18:00 UK Time',
  responseProtocol: 'Within 48 standard hours.',
};

export const DEFAULT_WORKSPACE_SETTINGS: WorkspaceSettingsData = {
  workspaceName: 'PhoennixAI CMS',
  workspaceIconUrl: '/logo.png',
  enforceTwoFactor: false,
  googleSheetsMode: 'AUTO',
  googleSheetWebhookUrl: '',
  googleSpreadsheetId: '',
  googleSheetSubscribersTab: 'Subscribers',
  googleSheetContactTab: 'About Contacts',
};

/** Strips internal governance and Google Sheets fields before sending site settings to public callers. */
export function pickPublicSiteSettings(
  row?: Partial<SiteSettingsData> | null
): SiteSettingsData {
  return {
    instagramUrl: row?.instagramUrl ?? DEFAULT_SITE_SETTINGS.instagramUrl,
    linkedinUrl: row?.linkedinUrl ?? DEFAULT_SITE_SETTINGS.linkedinUrl,
    facebookUrl: row?.facebookUrl ?? DEFAULT_SITE_SETTINGS.facebookUrl,
    twitterUrl: row?.twitterUrl ?? DEFAULT_SITE_SETTINGS.twitterUrl,
    pinterestUrl: row?.pinterestUrl ?? DEFAULT_SITE_SETTINGS.pinterestUrl,
    contactEmail: row?.contactEmail ?? DEFAULT_SITE_SETTINGS.contactEmail,
    officeAddress: row?.officeAddress ?? DEFAULT_SITE_SETTINGS.officeAddress,
    registeredAddress: row?.registeredAddress ?? DEFAULT_SITE_SETTINGS.registeredAddress,
    operationalHours: row?.operationalHours ?? DEFAULT_SITE_SETTINGS.operationalHours,
    responseProtocol: row?.responseProtocol ?? DEFAULT_SITE_SETTINGS.responseProtocol,
  };
}
