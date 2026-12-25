export type AdminPageKey =
  | 'overview'
  | 'submissions'
  | 'campaigns'
  | 'blog'
  | 'case-studies'
  | 'careers'
  | 'team'
  | 'testimonials'
  | 'demo-hub'
  | 'catalog'
  | 'legal'
  | 'site-settings'
  | 'users'
  | 'security'
  | 'settings';

export interface TrackAdminViewParams {
  kind?: 'PAGE_VIEW' | 'RECORD_VIEWED';
  pageKey: AdminPageKey;
  subSection?: string;
  resourceTitle?: string;
}

/** Records an admin page navigation or record inspection event in SecurityAuditLog. */
export async function trackAdminView(params: TrackAdminViewParams): Promise<void> {
  try {
    await fetch('/api/admin/audit/page-view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      keepalive: true,
    });
  } catch {
    // Non-blocking audit telemetry
  }
}

