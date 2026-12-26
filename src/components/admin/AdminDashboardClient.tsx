'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Inbox,
  Megaphone,
  FileText,
  Layers,
  Briefcase,
  Boxes,
  Scale,
  Globe,
  Users,
  UserCheck,
  MessageSquareQuote,
  LayoutPanelTop,
  ShieldCheck,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldAlert,
  Eye,
} from 'lucide-react';
import OverviewTab, { type OverviewData } from './OverviewTab';
import SubmissionsTab from './SubmissionsTab';
import CampaignsTab from './CampaignsTab';
import BlogTab from './BlogTab';
import CaseStudiesTab from './CaseStudiesTab';
import CareersTab from './CareersTab';
import TeamTab from './TeamTab';
import TestimonialsTab from './TestimonialsTab';
import DemoHubTab from './DemoHubTab';
import CatalogFaqTab from './CatalogFaqTab';
import LegalPagesTab from './LegalPagesTab';
import SiteSettingsTab from './SiteSettingsTab';
import UsersManagementTab from './UsersManagementTab';
import SecurityTab from './SecurityTab';
import SettingsTab from './SettingsTab';
import { useAdminToast } from './AdminToastProvider';
import { trackAdminView, type AdminPageKey } from '@/lib/audit-client';

export interface DashboardUser {
  id: string;
  email: string;
  fullName: string;
  jobTitle: string | null;
  avatarUrl: string | null;
  themePreference: 'LIGHT' | 'DARK' | 'SYSTEM';
  notifyNewLead: boolean;
  notifyContentPublished: boolean;
  role: string;
  twoFactorEnabled: boolean;
}

export interface WorkspaceBranding {
  workspaceName: string;
  workspaceIconUrl: string;
  enforceTwoFactor: boolean;
}

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'submissions', label: 'Leads', icon: Inbox },
  { id: 'campaigns', label: 'News Campaigns', icon: Megaphone },
  { id: 'blog', label: 'Blog Articles', icon: FileText },
  { id: 'case-studies', label: 'Case Studies', icon: Layers },
  { id: 'careers', label: 'Career Roles', icon: Briefcase },
  { id: 'team', label: 'Team Members', icon: UserCheck },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'demo-hub', label: 'Demo Hub & Sliders', icon: LayoutPanelTop },
  { id: 'catalog', label: 'Packages, Kits & FAQs', icon: Boxes },
  { id: 'legal', label: 'Legal & Security Pages', icon: Scale },
  { id: 'site-settings', label: 'Site & Footer Info', icon: Globe },
  { id: 'users', label: 'Users & Access', icon: Users },
  { id: 'security', label: 'Security & 2FA', icon: ShieldCheck },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

function applyCmsTheme(pref: 'LIGHT' | 'DARK' | 'SYSTEM'): void {
  if (typeof document === 'undefined') return;
  const schemeValue = pref === 'LIGHT' ? 'light' : pref === 'DARK' ? 'dark' : 'light dark';
  const themeAttr = pref === 'LIGHT' ? 'light' : pref === 'DARK' ? 'dark' : 'system';

  let meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'color-scheme';
    document.head.appendChild(meta);
  }
  meta.content = schemeValue;

  const shell = document.querySelector<HTMLElement>('.admin-shell');
  if (shell) {
    shell.setAttribute('data-admin-theme', themeAttr);
  }

  try {
    if (pref === 'LIGHT' || pref === 'DARK') {
      localStorage.setItem('phoennix_admin_theme', pref.toLowerCase());
    } else {
      localStorage.removeItem('phoennix_admin_theme');
    }
  } catch {
    // Ignore storage quota / blocked third-party storage errors
  }
}

function resolveTabFromPathname(pathname: string | null): string {
  if (!pathname || pathname === '/admin/dashboard') return 'overview';
  const prefix = '/admin/dashboard/';
  if (!pathname.startsWith(prefix)) return 'overview';
  const segment = pathname.slice(prefix.length).split('/')[0] || 'overview';
  return NAV_ITEMS.some((item) => item.id === segment) ? segment : 'overview';
}

function getTabRoutePath(tabId: string): string {
  return tabId === 'overview' ? '/admin/dashboard' : `/admin/dashboard/${tabId}`;
}

export default function AdminDashboardClient({
  initialUser,
  initialWorkspace,
}: {
  initialUser: DashboardUser;
  initialWorkspace: WorkspaceBranding;
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useAdminToast();
  const [user, setUser] = useState<DashboardUser>(initialUser);
  const [workspace, setWorkspace] = useState<WorkspaceBranding>(initialWorkspace);
  const routeTab = resolveTabFromPathname(pathname);
  const [activeTab, setActiveTab] = useState<string>(
    initialWorkspace.enforceTwoFactor && !initialUser.twoFactorEnabled ? 'security' : routeTab
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [auditRefreshKey, setAuditRefreshKey] = useState(0);
  const lastLoggedTabRef = useRef<string | null>(null);
  const twoFaToastShownRef = useRef(false);

  const twoFaLockedOut = workspace.enforceTwoFactor && !user.twoFactorEnabled;

  useEffect(() => {
    if (!twoFaLockedOut && !user.twoFactorEnabled && !twoFaToastShownRef.current) {
      twoFaToastShownRef.current = true;
      toast.warning(
        `Two-Factor Authentication is not enrolled yet on ${user.email}. Click 2FA RECOMMENDED or open Security & 2FA to enroll.`,
        { title: 'Security Recommendation', durationMs: 8000 }
      );
    }
  }, [twoFaLockedOut, user.twoFactorEnabled, user.email, toast]);

  // Apply CMS dashboard theme & listen for cross-tab storage changes (modern-web-guidance)
  useEffect(() => {
    applyCmsTheme(user.themePreference);
  }, [user.themePreference]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== 'phoennix_admin_theme') return;
      const next =
        event.newValue === 'light'
          ? 'LIGHT'
          : event.newValue === 'dark'
          ? 'DARK'
          : 'SYSTEM';
      setUser((prev) => ({ ...prev, themePreference: next }));
    };
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
      if (meta) meta.content = 'light';
    };
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined' && workspace.workspaceName) {
      document.title = `${workspace.workspaceName} | Control Plane`;
    }
  }, [workspace.workspaceName]);

  const loadOverview = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const [ovRes, meRes] = await Promise.all([
        fetch('/api/admin/overview'),
        fetch('/api/auth/me'),
      ]);
      if (ovRes.ok) {
        setOverview(await ovRes.json());
      } else if (ovRes.status === 401) {
        router.push('/admin/login');
      }
      if (meRes.ok) {
        const me = await meRes.json();
        if (me.user) setUser(me.user);
        if (me.workspace) setWorkspace(me.workspace);
      }
    } finally {
      setLoadingOverview(false);
    }
  }, [router]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const canManageUsers = user.role === 'SUPER_ADMIN' || user.role === 'ADMIN';

  const navigateToTab = useCallback(
    (tabId: string) => {
      const targetTab =
        twoFaLockedOut ? 'security' : tabId === 'users' && !canManageUsers ? 'overview' : tabId;
      const targetPath = getTabRoutePath(targetTab);
      setActiveTab(targetTab);
      if (pathname !== targetPath) {
        router.push(targetPath);
      }
    },
    [twoFaLockedOut, canManageUsers, pathname, router]
  );

  useEffect(() => {
    const nextRouteTab = resolveTabFromPathname(pathname);
    if (twoFaLockedOut && nextRouteTab !== 'security') {
      setActiveTab('security');
      if (pathname !== '/admin/dashboard/security') {
        router.replace('/admin/dashboard/security');
      }
      return;
    }
    if (nextRouteTab === 'users' && !canManageUsers) {
      setActiveTab('overview');
      if (pathname !== '/admin/dashboard') {
        router.replace('/admin/dashboard');
      }
      return;
    }
    setActiveTab(nextRouteTab);
  }, [pathname, twoFaLockedOut, canManageUsers, router]);

  useEffect(() => {
    if (lastLoggedTabRef.current === activeTab) return;
    const isInitial = lastLoggedTabRef.current === null;
    lastLoggedTabRef.current = activeTab;

    void trackAdminView({
      kind: 'PAGE_VIEW',
      pageKey: activeTab as AdminPageKey,
    }).then(() => {
      if (activeTab === 'security') {
        setAuditRefreshKey((k) => k + 1);
      } else if (!isInitial && activeTab === 'overview') {
        void loadOverview();
      }
    });
  }, [activeTab, loadOverview]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  const unreadCount = overview?.kpis.unreadSubmissions ?? 0;
  const softDeletedCount = overview?.kpis.security.softDeletedCount ?? 0;
  const visibleNavItems = NAV_ITEMS.filter((item) => item.id !== 'users' || canManageUsers);

  const initials = (user.fullName || user.email)
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="admin-layout">
      {/* Persistent Flat Sidebar */}
      <aside className={`admin-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div>
          <div className="admin-sidebar-logo">
            <div className="admin-workspace-lockup">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={workspace.workspaceIconUrl || '/logo.png'}
                alt={workspace.workspaceName || 'PhoennixAI CMS'}
                className="admin-workspace-icon"
              />
              <span className="admin-workspace-name">
                {workspace.workspaceName || 'PhoennixAI CMS'}
              </span>
            </div>
            <button
              type="button"
              className="admin-mobile-nav-btn"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
            >
              <X size={16} />
            </button>
          </div>

          <nav aria-label="CMS Sections" className="admin-nav-list">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const isLocked = twoFaLockedOut && item.id !== 'security';
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isLocked}
                  title={
                    isLocked ? 'Enroll Two-Factor Authentication first to unlock CMS sections.' : undefined
                  }
                  onClick={() => {
                    if (isLocked) return;
                    navigateToTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`admin-nav-btn ${isActive ? 'active' : ''}`}
                  style={isLocked ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
                >
                  <span className="admin-nav-left">
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'submissions' && unreadCount > 0 && (
                    <span className="admin-nav-badge">{unreadCount}</span>
                  )}
                  {item.id === 'users' && user.role === 'SUPER_ADMIN' && softDeletedCount > 0 && (
                    <span className="admin-nav-badge">{softDeletedCount}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <button
            type="button"
            className="admin-user-box admin-user-box-btn"
            onClick={() => {
              if (!twoFaLockedOut) {
                navigateToTab('settings');
                setMobileMenuOpen(false);
              }
            }}
            title={twoFaLockedOut ? 'Enroll 2FA first' : 'Open My Profile & Settings'}
          >
            <div className="admin-avatar-mini" aria-hidden="true">
              {user.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatarUrl} alt="" />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div style={{ minWidth: 0, textAlign: 'left' }}>
              <div className="admin-user-name">{user.fullName}</div>
              {user.jobTitle && (
                <div className="admin-user-job">{user.jobTitle}</div>
              )}
              <div className="admin-user-role">
                {user.role} · {user.twoFactorEnabled ? '2FA ON' : '2FA OFF'}
              </div>
            </div>
          </button>

          <button type="button" className="admin-btn-secondary" onClick={handleLogout}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Panel */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              className="admin-mobile-nav-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <h1 className="admin-topbar-title">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'CMS Dashboard'}
            </h1>
          </div>

          <div className="admin-topbar-meta">
            {user.twoFactorEnabled ? (
              <span className="admin-badge badge-olive">2FA ENFORCED</span>
            ) : (
              <button
                type="button"
                className="admin-badge badge-danger"
                style={{ cursor: 'pointer' }}
                onClick={() => navigateToTab('security')}
                title="Open Security & 2FA to enroll"
              >
                2FA RECOMMENDED
              </button>
            )}
            <Link
              href="/"
              target="_blank"
              className="admin-btn-secondary"
              style={{ textDecoration: 'none' }}
            >
              Live Site <ExternalLink size={13} />
            </Link>
          </div>
        </header>

        <main className="admin-content">
          {twoFaLockedOut && (
            <div className="admin-alert admin-alert-error" style={{ alignItems: 'center' }}>
              <ShieldAlert size={18} style={{ flexShrink: 0 }} />
              <span>
                <strong>Workspace Security Policy:</strong> Two-Factor Authentication is enforced
                by your administrator. Complete TOTP enrollment below to unlock CMS workspaces.
              </span>
            </div>
          )}

          {user.role === 'VIEWER' && (
            <div className="admin-alert admin-alert-warn" style={{ alignItems: 'center' }}>
              <Eye size={16} />
              <span>
                Signed in with <strong>VIEWER</strong> role — CMS content, inbound records, and
                news campaigns are read-only.
              </span>
            </div>
          )}

          {!twoFaLockedOut && activeTab === 'overview' && (
            <OverviewTab
              data={overview}
              loading={loadingOverview}
              userRole={user.role}
              onNavigateTab={navigateToTab}
            />
          )}

          {!twoFaLockedOut && activeTab === 'submissions' && (
            <SubmissionsTab userRole={user.role} onChanged={loadOverview} />
          )}

          {!twoFaLockedOut && activeTab === 'campaigns' && (
            <CampaignsTab
              userRole={user.role}
              currentUserEmail={user.email}
              onChanged={loadOverview}
            />
          )}

          {!twoFaLockedOut && activeTab === 'blog' && (
            <BlogTab
              userRole={user.role}
              currentUser={{ fullName: user.fullName, jobTitle: user.jobTitle }}
              onChanged={loadOverview}
            />
          )}

          {!twoFaLockedOut && activeTab === 'case-studies' && (
            <CaseStudiesTab userRole={user.role} onChanged={loadOverview} />
          )}

          {!twoFaLockedOut && activeTab === 'careers' && (
            <CareersTab userRole={user.role} onChanged={loadOverview} />
          )}

          {!twoFaLockedOut && activeTab === 'team' && (
            <TeamTab userRole={user.role} onChanged={loadOverview} />
          )}

          {!twoFaLockedOut && activeTab === 'testimonials' && (
            <TestimonialsTab userRole={user.role} onChanged={loadOverview} />
          )}

          {!twoFaLockedOut && activeTab === 'demo-hub' && (
            <DemoHubTab userRole={user.role} onChanged={loadOverview} />
          )}

          {!twoFaLockedOut && activeTab === 'catalog' && (
            <CatalogFaqTab userRole={user.role} onChanged={loadOverview} />
          )}

          {!twoFaLockedOut && activeTab === 'legal' && (
            <LegalPagesTab userRole={user.role} onChanged={loadOverview} />
          )}

          {!twoFaLockedOut && activeTab === 'site-settings' && (
            <SiteSettingsTab userRole={user.role} onChanged={loadOverview} />
          )}

          {!twoFaLockedOut && activeTab === 'users' && canManageUsers && (
            <UsersManagementTab currentUser={user} onChanged={loadOverview} />
          )}

          {activeTab === 'security' && (
            <SecurityTab
              currentUser={user}
              enforceTwoFactor={workspace.enforceTwoFactor}
              onUserStateChanged={loadOverview}
              onNavigateTab={navigateToTab}
              auditRefreshKey={auditRefreshKey}
            />
          )}

          {!twoFaLockedOut && activeTab === 'settings' && (
            <SettingsTab
              currentUser={user}
              workspace={workspace}
              onUserUpdated={(nextUser) => setUser((prev) => ({ ...prev, ...nextUser }))}
              onWorkspaceUpdated={(nextWorkspace) => setWorkspace(nextWorkspace)}
              onThemePreview={(theme) => {
                setUser((prev) => ({ ...prev, themePreference: theme }));
                applyCmsTheme(theme);
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}
