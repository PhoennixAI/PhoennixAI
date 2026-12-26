import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { parseJsonBody } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

const PAGE_TITLES = {
  overview: 'Overview',
  submissions: 'Inbound Triage',
  campaigns: 'Article Subscribers',
  blog: 'Blog Articles',
  'case-studies': 'Case Studies',
  careers: 'Career Roles',
  team: 'Team Members',
  'demo-hub': 'Demo Hub & Sliders',
  catalog: 'Marketplace & FAQs',
  legal: 'Legal & Security Pages',
  'site-settings': 'Site & Footer Info',
  users: 'Users & Access',
  security: 'Security & 2FA',
  settings: 'Settings & Profile',
} as const;

type PageKey = keyof typeof PAGE_TITLES;

const pageViewSchema = z.object({
  kind: z.enum(['PAGE_VIEW', 'RECORD_VIEWED']).default('PAGE_VIEW'),
  pageKey: z.enum([
    'overview',
    'submissions',
    'campaigns',
    'blog',
    'case-studies',
    'careers',
    'team',
    'demo-hub',
    'catalog',
    'legal',
    'site-settings',
    'users',
    'security',
    'settings',
  ]),
  subSection: z.string().trim().max(80).optional(),
  resourceTitle: z.string().trim().max(180).optional(),
});

const DEDUPE_WINDOW_MS = 2000;
const RECENT_VIEW_EVENTS = new Map<string, number>();

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const parsed = await parseJsonBody(request, pageViewSchema);
  if (parsed.error) return parsed.error;

  const { kind, pageKey, subSection, resourceTitle } = parsed.data;

  if (pageKey === 'users' && auth.admin.role !== 'SUPER_ADMIN' && auth.admin.role !== 'ADMIN') {
    return NextResponse.json(
      { error: 'Insufficient role privileges for Users & Access.' },
      { status: 403 }
    );
  }

  const now = Date.now();
  const dedupeKey = `${auth.admin.id}:${kind}:${pageKey}:${subSection ?? ''}:${resourceTitle ?? ''}`;
  const lastSeen = RECENT_VIEW_EVENTS.get(dedupeKey);
  if (lastSeen && now - lastSeen < DEDUPE_WINDOW_MS) {
    return NextResponse.json({ ok: true, deduplicated: true });
  }

  if (RECENT_VIEW_EVENTS.size >= 500) {
    for (const [k, ts] of RECENT_VIEW_EVENTS.entries()) {
      if (now - ts >= DEDUPE_WINDOW_MS) {
        RECENT_VIEW_EVENTS.delete(k);
      }
    }
    if (RECENT_VIEW_EVENTS.size >= 500) {
      RECENT_VIEW_EVENTS.clear();
    }
  }
  RECENT_VIEW_EVENTS.set(dedupeKey, now);

  const pageTitle = PAGE_TITLES[pageKey as PageKey];
  const routePath = pageKey === 'overview' ? '/admin/dashboard' : `/admin/dashboard/${pageKey}`;
  const details =
    kind === 'RECORD_VIEWED'
      ? `Viewed ${subSection || pageTitle}: "${resourceTitle || 'Record'}" (${routePath})`
      : `Navigated to ${pageTitle}${subSection ? ` (${subSection})` : ''} (${routePath})`;

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: kind,
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details,
  });

  return NextResponse.json({ ok: true, deduplicated: false });
}

