'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  User,
  Sun,
  Moon,
  Monitor,
  Bell,
  ShieldAlert,
  Building2,
  Upload,
  Check,
  Trash2,
  Table2,
  Copy,
  Code,
  AlertTriangle,
} from 'lucide-react';
import AdminDialog from './AdminDialog';
import { useAdminToast } from './AdminToastProvider';
import type { DashboardUser, WorkspaceBranding } from './AdminDashboardClient';
import { trackAdminView } from '@/lib/audit-client';

interface SettingsTabProps {
  currentUser: DashboardUser;
  workspace: WorkspaceBranding;
  onUserUpdated: (user: DashboardUser) => void;
  onWorkspaceUpdated: (workspace: WorkspaceBranding) => void;
  onThemePreview: (theme: 'LIGHT' | 'DARK' | 'SYSTEM') => void;
}

type SettingsSection = 'profile' | 'appearance' | 'workspace' | 'danger';

export default function SettingsTab({
  currentUser,
  workspace,
  onUserUpdated,
  onWorkspaceUpdated,
  onThemePreview,
}: SettingsTabProps) {
  const router = useRouter();
  const toast = useAdminToast();
  const isPrivilegedAdmin =
    currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN';

  const [section, setSection] = useState<SettingsSection>('profile');
  const [osPrefersDark, setOsPrefersDark] = useState(false);

  // Personal Profile State
  const [fullName, setFullName] = useState(currentUser.fullName);
  const [email, setEmail] = useState(currentUser.email);
  const [jobTitle, setJobTitle] = useState(currentUser.jobTitle || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl || '');
  const [themePreference, setThemePreference] = useState<'LIGHT' | 'DARK' | 'SYSTEM'>(
    currentUser.themePreference
  );
  const [notifyNewLead, setNotifyNewLead] = useState(currentUser.notifyNewLead);
  const [notifyContentPublished, setNotifyContentPublished] = useState(
    currentUser.notifyContentPublished
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Workspace & Google Sheets State (ADMIN / SUPER_ADMIN only)
  const [workspaceName, setWorkspaceName] = useState(workspace.workspaceName);
  const [workspaceIconUrl, setWorkspaceIconUrl] = useState(workspace.workspaceIconUrl);
  const [enforceTwoFactor, setEnforceTwoFactor] = useState(workspace.enforceTwoFactor);
  const [googleSheetsMode, setGoogleSheetsMode] = useState<
    'AUTO' | 'WEBHOOK' | 'SERVICE_ACCOUNT' | 'DISABLED'
  >('AUTO');
  const [googleSheetWebhookUrl, setGoogleSheetWebhookUrl] = useState('');
  const [googleSpreadsheetId, setGoogleSpreadsheetId] = useState('');
  const [googleSheetSubscribersTab, setGoogleSheetSubscribersTab] = useState('Subscribers');
  const [googleSheetContactTab, setGoogleSheetContactTab] = useState('About Contacts');
  const [serviceAccountConfigured, setServiceAccountConfigured] = useState(false);
  const [appsScriptTemplate, setAppsScriptTemplate] = useState('');
  const [showScriptCode, setShowScriptCode] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [savingWorkspace, setSavingWorkspace] = useState(false);
  const [uploadingIcon, setUploadingIcon] = useState(false);
  const [testingSheets, setTestingSheets] = useState(false);

  // Danger Zone Self-Delete Modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmEmail, setDeleteConfirmEmail] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  // Track OS color scheme for "System Default (Currently Dark/Light)" label
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    setOsPrefersDark(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setOsPrefersDark(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    setFullName(currentUser.fullName);
    setEmail(currentUser.email);
    setJobTitle(currentUser.jobTitle || '');
    setAvatarUrl(currentUser.avatarUrl || '');
    setThemePreference(currentUser.themePreference);
    setNotifyNewLead(currentUser.notifyNewLead);
    setNotifyContentPublished(currentUser.notifyContentPublished);
  }, [currentUser]);

  const loadWorkspaceSettings = useCallback(async () => {
    if (!isPrivilegedAdmin) return;
    const res = await fetch('/api/admin/workspace');
    if (!res.ok) return;
    const data = await res.json();
    if (data.workspace) {
      setWorkspaceName(data.workspace.workspaceName || 'PhoennixAI CMS');
      setWorkspaceIconUrl(data.workspace.workspaceIconUrl || '/logo.png');
      setEnforceTwoFactor(Boolean(data.workspace.enforceTwoFactor));
      if (data.workspace.googleSheetsMode) {
        setGoogleSheetsMode(data.workspace.googleSheetsMode);
      }
      setGoogleSheetWebhookUrl(data.workspace.googleSheetWebhookUrl || '');
      setGoogleSpreadsheetId(data.workspace.googleSpreadsheetId || '');
      setGoogleSheetSubscribersTab(data.workspace.googleSheetSubscribersTab || 'Subscribers');
      setGoogleSheetContactTab(data.workspace.googleSheetContactTab || 'About Contacts');
    }
    setServiceAccountConfigured(Boolean(data.serviceAccountConfigured));
    setAppsScriptTemplate(data.appsScriptTemplate || '');
  }, [isPrivilegedAdmin]);

  useEffect(() => {
    loadWorkspaceSettings();
  }, [loadWorkspaceSettings]);

  const saveProfilePreferences = async (overrideTheme?: 'LIGHT' | 'DARK' | 'SYSTEM') => {
    const nextTheme = overrideTheme ?? themePreference;
    setSavingProfile(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          jobTitle: jobTitle.trim() || null,
          avatarUrl: avatarUrl.trim() || null,
          themePreference: nextTheme,
          notifyNewLead,
          notifyContentPublished,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Could not update preferences.');
        return;
      }
      onUserUpdated(data.user);
      toast.success('Profile details, CMS theme, and notification preferences saved.');
    } catch {
      toast.error('Network error saving profile preferences.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/profile/avatar', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Avatar upload failed.');
        return;
      }
      setAvatarUrl(data.avatarUrl);
      onUserUpdated({ ...currentUser, avatarUrl: data.avatarUrl });
      toast.success('Profile avatar uploaded.');
    } catch {
      toast.error('Network error uploading avatar.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleWorkspaceIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingIcon(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/workspace/icon', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Workspace icon upload failed.');
        return;
      }
      setWorkspaceIconUrl(data.workspaceIconUrl);
      onWorkspaceUpdated({ ...workspace, workspaceIconUrl: data.workspaceIconUrl });
      toast.success('Workspace sidebar icon uploaded.');
    } catch {
      toast.error('Network error uploading icon.');
    } finally {
      setUploadingIcon(false);
    }
  };

  const handleSaveWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPrivilegedAdmin) return;
    setSavingWorkspace(true);
    try {
      const res = await fetch('/api/admin/workspace', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceName: workspaceName.trim(),
          workspaceIconUrl: workspaceIconUrl.trim() || '/logo.png',
          enforceTwoFactor,
          googleSheetsMode,
          googleSheetWebhookUrl: googleSheetWebhookUrl.trim(),
          googleSpreadsheetId: googleSpreadsheetId.trim(),
          googleSheetSubscribersTab: googleSheetSubscribersTab.trim() || 'Subscribers',
          googleSheetContactTab: googleSheetContactTab.trim() || 'About Contacts',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Could not save workspace settings.');
        return;
      }
      onWorkspaceUpdated({
        workspaceName: data.workspace.workspaceName,
        workspaceIconUrl: data.workspace.workspaceIconUrl,
        enforceTwoFactor: data.workspace.enforceTwoFactor,
      });
      toast.success('Workspace branding, 2FA enforcement policy, and Google Sheets config saved.');
    } catch {
      toast.error('Network error saving workspace settings.');
    } finally {
      setSavingWorkspace(false);
    }
  };

  const handleTestSheets = async () => {
    setTestingSheets(true);
    try {
      const res = await fetch('/api/admin/workspace/test-sheets', { method: 'POST' });
      const data = await res.json();
      const msg = data.message || (res.ok ? 'Connected cleanly.' : 'Connection test failed.');
      if (res.ok) {
        toast.success(msg);
      } else {
        toast.error(msg);
      }
    } catch {
      toast.error('Network error testing Google Sheets.');
    } finally {
      setTestingSheets(false);
    }
  };

  const handleSelfDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError('');
    setDeletingAccount(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: deletePassword,
          confirmEmail: deleteConfirmEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDeleteError(data.error || 'Could not delete account.');
        return;
      }
      router.push('/admin/login');
      router.refresh();
    } catch {
      setDeleteError('Network error deleting account.');
    } finally {
      setDeletingAccount(false);
    }
  };

  const initials = (fullName || currentUser.email)
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Settings Section Switcher */}
      <div className="admin-toolbar">
        <div className="admin-filter-pills" role="tablist" aria-label="Settings sections">
          {[
            { id: 'profile' as const, label: 'My Profile' },
            { id: 'appearance' as const, label: 'Appearance & Notifications' },
            ...(isPrivilegedAdmin
              ? [{ id: 'workspace' as const, label: 'Workspace & Google Sheets' }]
              : []),
            { id: 'danger' as const, label: 'Danger Zone' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={section === tab.id}
              className={`admin-filter-pill ${section === tab.id ? 'active' : ''}`}
              onClick={() => {
                setSection(tab.id);
                void trackAdminView({
                  kind: 'PAGE_VIEW',
                  pageKey: 'settings',
                  subSection: tab.label,
                });
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. MY PROFILE — User Details */}
      {section === 'profile' && (
        <section className="admin-card" aria-labelledby="settings-profile-heading">
          <div className="admin-card-header">
            <h2 id="settings-profile-heading" className="admin-card-title">
              MY PROFILE &amp; PERSONAL DETAILS
            </h2>
            <span className="admin-badge badge-olive">{currentUser.role}</span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void saveProfilePreferences();
            }}
            className="admin-form"
          >
            {/* Profile Avatar Upload & Preview */}
            <div className="admin-avatar-row">
              <div className="admin-avatar-circle" aria-label="Profile avatar preview">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarUrl} alt={fullName || 'Avatar'} />
                ) : (
                  <span>{initials || <User size={22} />}</span>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <label className="admin-btn-secondary" style={{ cursor: 'pointer' }}>
                    <Upload size={13} />
                    <span>{uploadingAvatar ? 'UPLOADING...' : 'Upload Avatar Image'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="admin-sr-only"
                      disabled={uploadingAvatar}
                      onChange={handleAvatarUpload}
                    />
                  </label>
                  {avatarUrl && (
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      onClick={() => setAvatarUrl('')}
                    >
                      Remove Avatar
                    </button>
                  )}
                </div>
                <input
                  id="prof-avatar-url"
                  type="text"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="Or paste an image URL (/api/uploads/... or https://...)"
                  className="admin-input"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="admin-field">
                <label htmlFor="prof-name" className="admin-label">
                  FULL NAME
                </label>
                <input
                  id="prof-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="admin-input"
                />
              </div>

              <div className="admin-field">
                <label htmlFor="prof-email" className="admin-label">
                  EMAIL ADDRESS
                </label>
                <input
                  id="prof-email"
                  type="email"
                  spellCheck={false}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="admin-input"
                />
              </div>
            </div>

            <div className="admin-field">
              <label htmlFor="prof-job-title" className="admin-label">
                JOB TITLE (USED IN BLOG AUTHOR BYLINES)
              </label>
              <input
                id="prof-job-title"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Principal AI Systems Architect"
                className="admin-input"
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" disabled={savingProfile} className="admin-btn-primary">
                <Check size={15} /> {savingProfile ? 'SAVING...' : 'Save Profile Details'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* 2. APPEARANCE & NOTIFICATIONS */}
      {section === 'appearance' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <section className="admin-card" aria-labelledby="settings-theme-heading">
            <div className="admin-card-header">
              <h2 id="settings-theme-heading" className="admin-card-title">
                CMS DASHBOARD APPEARANCE
              </h2>
              <span className="admin-badge badge-slate">PER-ADMIN PREFERENCE</span>
            </div>

            <p style={{ fontSize: '0.92rem', color: 'var(--admin-text-muted)', margin: 0 }}>
              Choose how the CMS Control Plane renders for your account. System Default follows
              your operating system color scheme automatically.
            </p>

            <div className="admin-theme-grid" role="radiogroup" aria-label="CMS Theme Preference">
              {[
                {
                  id: 'LIGHT' as const,
                  title: 'Light Mode',
                  desc: 'Classic PhoennixAI sand & white architectural daylight surface.',
                  icon: Sun,
                },
                {
                  id: 'DARK' as const,
                  title: 'Dark Mode',
                  desc: 'High-contrast charcoal slate palette tuned for low-light operations.',
                  icon: Moon,
                },
                {
                  id: 'SYSTEM' as const,
                  title: `System Default (Currently ${osPrefersDark ? 'Dark' : 'Light'})`,
                  desc: 'Matches your device OS appearance preference automatically.',
                  icon: Monitor,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = themePreference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`admin-theme-option ${active ? 'active' : ''}`}
                    onClick={() => {
                      setThemePreference(opt.id);
                      onThemePreview(opt.id);
                      void saveProfilePreferences(opt.id);
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          fontWeight: 700,
                          fontFamily: 'var(--font-agdasima)',
                          fontSize: '1.15rem',
                          textTransform: 'uppercase',
                        }}
                      >
                        <Icon size={16} /> {opt.title}
                      </span>
                      {active && <Check size={16} style={{ color: 'var(--primary-olive)' }} />}
                    </div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: '0.84rem',
                        color: 'var(--admin-text-muted)',
                        lineHeight: 1.45,
                        textAlign: 'left',
                      }}
                    >
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="admin-card" aria-labelledby="settings-notify-heading">
            <div className="admin-card-header">
              <h2 id="settings-notify-heading" className="admin-card-title">
                EMAIL NOTIFICATIONS
              </h2>
              <Bell size={16} style={{ color: 'var(--admin-slate)' }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <label className="admin-toggle-row">
                <div>
                  <div className="admin-toggle-title">New Inbound Lead &amp; Demo Alerts</div>
                  <div className="admin-toggle-desc">
                    Receive an email via Resend whenever a visitor submits an Intro Call booking,
                    About Us message, Partnership, White-Label request, or Career application.
                  </div>
                </div>
                <input
                  type="checkbox"
                  role="switch"
                  checked={notifyNewLead}
                  onChange={(e) => setNotifyNewLead(e.target.checked)}
                  className="admin-switch-input"
                />
              </label>

              <label className="admin-toggle-row">
                <div>
                  <div className="admin-toggle-title">Team Content Publishing Alerts</div>
                  <div className="admin-toggle-desc">
                    Receive an email alert when another administrator publishes a new blog article,
                    case study, career role, white-label kit, or legal policy update.
                  </div>
                </div>
                <input
                  type="checkbox"
                  role="switch"
                  checked={notifyContentPublished}
                  onChange={(e) => setNotifyContentPublished(e.target.checked)}
                  className="admin-switch-input"
                />
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                disabled={savingProfile}
                className="admin-btn-primary"
                onClick={() => void saveProfilePreferences()}
              >
                <Check size={15} /> {savingProfile ? 'SAVING...' : 'Save Notification Settings'}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* 3. WORKSPACE GOVERNANCE, BRANDING & GOOGLE SHEETS (ADMIN / SUPER_ADMIN ONLY) */}
      {section === 'workspace' && isPrivilegedAdmin && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <form onSubmit={handleSaveWorkspace} className="admin-form">
            <div className="admin-split-grid">
              {/* Left: Workspace Name & Icon + Enforce 2FA */}
              <section className="admin-card" aria-labelledby="ws-brand-heading">
                <div className="admin-card-header">
                  <h2 id="ws-brand-heading" className="admin-card-title">
                    WORKSPACE BRANDING &amp; SECURITY
                  </h2>
                  <span className="admin-badge badge-olive">ADMIN GOVERNANCE</span>
                </div>

                {/* Live Sidebar Lockup Preview */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 14px',
                    background: 'var(--admin-surface-subtle)',
                    border: '1px solid var(--admin-border)',
                    borderRadius: '4px',
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={workspaceIconUrl || '/logo.png'}
                    alt={workspaceName || 'Workspace Icon'}
                    style={{ height: '30px', width: 'auto', objectFit: 'contain', borderRadius: '3px' }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontFamily: 'var(--font-agdasima)',
                        fontSize: '1.15rem',
                        fontWeight: 700,
                        letterSpacing: '0.5px',
                        textTransform: 'uppercase',
                      }}
                    >
                      {workspaceName || 'PhoennixAI CMS'}
                    </div>
                    <div
                      style={{
                        fontFamily: "'Fira Code', var(--font-mono)",
                        fontSize: '0.66rem',
                        color: 'var(--admin-text-muted)',
                      }}
                    >
                      SIDEBAR HEADER PREVIEW
                    </div>
                  </div>
                </div>

                <div className="admin-field">
                  <label htmlFor="ws-name" className="admin-label">
                    CMS WORKSPACE NAME
                  </label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <Building2 size={16} style={{ color: 'var(--admin-text-muted)', flexShrink: 0 }} />
                    <input
                      id="ws-name"
                      required
                      value={workspaceName}
                      onChange={(e) => setWorkspaceName(e.target.value)}
                      placeholder="PhoennixAI CMS"
                      className="admin-input"
                    />
                  </div>
                </div>

                <div className="admin-field">
                  <label htmlFor="ws-icon-url" className="admin-label">
                    WORKSPACE SIDEBAR ICON
                  </label>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                    <label className="admin-btn-secondary" style={{ cursor: 'pointer' }}>
                      <Upload size={13} />
                      <span>{uploadingIcon ? 'UPLOADING...' : 'Upload Sidebar Icon'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        className="admin-sr-only"
                        disabled={uploadingIcon}
                        onChange={handleWorkspaceIconUpload}
                      />
                    </label>
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      onClick={() => setWorkspaceIconUrl('/logo.png')}
                    >
                      Reset Default Logo
                    </button>
                  </div>
                  <input
                    id="ws-icon-url"
                    value={workspaceIconUrl}
                    onChange={(e) => setWorkspaceIconUrl(e.target.value)}
                    placeholder="/logo.png"
                    className="admin-input"
                  />
                </div>

                <label className="admin-toggle-row" style={{ marginTop: '4px' }}>
                  <div>
                    <div className="admin-toggle-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <ShieldAlert size={15} style={{ color: 'var(--primary-olive)' }} />
                      <span>Enforce Two-Factor Authentication (2FA)</span>
                    </div>
                    <div className="admin-toggle-desc">
                      Requires every CMS user to enroll an authenticator app before accessing
                      content tabs and prevents users from disabling 2FA.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={enforceTwoFactor}
                    onChange={(e) => setEnforceTwoFactor(e.target.checked)}
                    className="admin-switch-input"
                  />
                </label>
              </section>

              {/* Right: System Google Sheets Sync */}
              <section className="admin-card" aria-labelledby="ws-sheets-heading">
                <div className="admin-card-header">
                  <h2 id="ws-sheets-heading" className="admin-card-title">
                    SYSTEM GOOGLE SHEET SYNC
                  </h2>
                  <span className={`admin-badge ${serviceAccountConfigured ? 'badge-success' : 'badge-neutral'}`}>
                    {serviceAccountConfigured ? 'ENV SERVICE ACCOUNT READY' : 'WEBHOOK / .ENV'}
                  </span>
                </div>

                <p style={{ fontSize: '0.88rem', color: 'var(--admin-text-muted)', margin: 0 }}>
                  Automatically syncs Blog Article Subscribers, Newsletter Subscribers, and About
                  Us contact enquiries into your system Google Sheet in real time.
                </p>

                <div className="admin-field">
                  <label htmlFor="ws-sheets-mode" className="admin-label">
                    INTEGRATION MODE
                  </label>
                  <select
                    id="ws-sheets-mode"
                    value={googleSheetsMode}
                    onChange={(e) =>
                      setGoogleSheetsMode(
                        e.target.value as 'AUTO' | 'WEBHOOK' | 'SERVICE_ACCOUNT' | 'DISABLED'
                      )
                    }
                    className="admin-select"
                  >
                    <option value="AUTO">AUTO (Prefer Webhook URL, fallback to .env Service Account)</option>
                    <option value="WEBHOOK">WEBHOOK (Google Apps Script Web App URL)</option>
                    <option value="SERVICE_ACCOUNT">SERVICE_ACCOUNT (Google Sheets API v4 via .env)</option>
                    <option value="DISABLED">DISABLED</option>
                  </select>
                </div>

                <div className="admin-field">
                  <label htmlFor="ws-webhook-url" className="admin-label">
                    GOOGLE APPS SCRIPT WEBHOOK URL
                  </label>
                  <input
                    id="ws-webhook-url"
                    type="url"
                    spellCheck={false}
                    value={googleSheetWebhookUrl}
                    onChange={(e) => setGoogleSheetWebhookUrl(e.target.value)}
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className="admin-input"
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="ws-spreadsheet-id" className="admin-label">
                    GOOGLE SPREADSHEET ID (FOR SERVICE ACCOUNT API V4)
                  </label>
                  <input
                    id="ws-spreadsheet-id"
                    spellCheck={false}
                    value={googleSpreadsheetId}
                    onChange={(e) => setGoogleSpreadsheetId(e.target.value)}
                    placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                    className="admin-input"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="admin-field">
                    <label htmlFor="ws-sub-tab" className="admin-label">
                      SUBSCRIBERS TAB
                    </label>
                    <input
                      id="ws-sub-tab"
                      value={googleSheetSubscribersTab}
                      onChange={(e) => setGoogleSheetSubscribersTab(e.target.value)}
                      placeholder="Subscribers"
                      className="admin-input"
                    />
                  </div>
                  <div className="admin-field">
                    <label htmlFor="ws-contact-tab" className="admin-label">
                      ABOUT CONTACTS TAB
                    </label>
                    <input
                      id="ws-contact-tab"
                      value={googleSheetContactTab}
                      onChange={(e) => setGoogleSheetContactTab(e.target.value)}
                      placeholder="About Contacts"
                      className="admin-input"
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    disabled={testingSheets}
                    onClick={handleTestSheets}
                  >
                    <Table2 size={14} />
                    {testingSheets ? 'TESTING...' : 'Test Sheet Connection'}
                  </button>
                  {appsScriptTemplate && (
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      onClick={() => setShowScriptCode((s) => !s)}
                    >
                      <Code size={14} /> {showScriptCode ? 'Hide' : 'Show'} Apps Script Receiver
                    </button>
                  )}
                </div>

                {showScriptCode && appsScriptTemplate && (
                  <div
                    style={{
                      padding: '12px',
                      background: 'var(--admin-surface-subtle)',
                      border: '1px solid var(--admin-border)',
                      borderRadius: '4px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '8px',
                      }}
                    >
                      <span className="admin-label">EXTENSIONS &rarr; APPS SCRIPT TEMPLATE</span>
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        style={{ padding: '4px 8px' }}
                        onClick={() => {
                          navigator.clipboard.writeText(appsScriptTemplate);
                          setCopiedScript(true);
                          setTimeout(() => setCopiedScript(false), 2000);
                          toast.info('Apps Script receiver code copied to clipboard.');
                        }}
                      >
                        <Copy size={12} /> {copiedScript ? 'Copied' : 'Copy Code'}
                      </button>
                    </div>
                    <pre
                      style={{
                        margin: 0,
                        overflowX: 'auto',
                        fontFamily: "'Fira Code', var(--font-mono)",
                        fontSize: '0.72rem',
                        lineHeight: 1.5,
                      }}
                    >
                      {appsScriptTemplate}
                    </pre>
                  </div>
                )}
              </section>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
              <button type="submit" disabled={savingWorkspace} className="admin-btn-primary">
                <Check size={15} />
                {savingWorkspace ? 'SAVING WORKSPACE...' : 'Save Workspace & Sync Settings'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. DANGER ZONE — Self Account Deletion */}
      {section === 'danger' && (
        <section className="admin-card admin-danger-zone-card" aria-labelledby="settings-danger-heading">
          <div className="admin-card-header">
            <h2
              id="settings-danger-heading"
              className="admin-card-title"
              style={{ color: 'var(--admin-danger-text)' }}
            >
              DANGER ZONE — DELETE MY ACCOUNT
            </h2>
            <span className="admin-badge badge-danger">IRREVERSIBLE SESSION TERMINATION</span>
          </div>

          <p style={{ fontSize: '0.94rem', color: 'var(--admin-text-muted)', margin: 0 }}>
            Deleting your administrator account (<strong>{currentUser.email}</strong>) immediately
            revokes all active CMS sessions, disables login credentials, and moves your user
            record to the Super Admin soft-delete recovery archive.
          </p>

          {currentUser.role === 'SUPER_ADMIN' && (
            <div className="admin-alert admin-alert-warn">
              <AlertTriangle size={17} style={{ flexShrink: 0 }} />
              <span>
                Governance safeguard: if you are the sole remaining active{' '}
                <code>SUPER_ADMIN</code>, ensure another team member holds{' '}
                <code>SUPER_ADMIN</code> privileges before deleting your own account.
              </span>
            </div>
          )}

          <div>
            <button
              type="button"
              className="admin-btn-danger"
              onClick={() => {
                setDeletePassword('');
                setDeleteConfirmEmail('');
                setDeleteError('');
                setDeleteModalOpen(true);
              }}
            >
              <Trash2 size={14} /> Delete My Account
            </button>
          </div>
        </section>
      )}

      {/* Confirm Account Self-Deletion Dialog */}
      <AdminDialog
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="CONFIRM ACCOUNT DELETION"
        maxWidth="480px"
        footer={
          <>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => setDeleteModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="self-delete-form"
              className="admin-btn-danger"
              disabled={deletingAccount}
            >
              <Trash2 size={14} />
              {deletingAccount ? 'DELETING...' : 'Confirm Account Deletion'}
            </button>
          </>
        }
      >
        <form id="self-delete-form" onSubmit={handleSelfDelete} className="admin-form">
          {deleteError && <div className="admin-alert admin-alert-error">{deleteError}</div>}
          <p style={{ fontSize: '0.9rem', color: 'var(--admin-text-muted)', margin: 0 }}>
            Verify your identity below to deactivate and delete <strong>{currentUser.email}</strong>.
          </p>

          <div className="admin-field">
            <label htmlFor="del-confirm-email" className="admin-label">
              TYPE YOUR EMAIL TO CONFIRM ({currentUser.email})
            </label>
            <input
              id="del-confirm-email"
              type="email"
              required
              value={deleteConfirmEmail}
              onChange={(e) => setDeleteConfirmEmail(e.target.value)}
              placeholder={currentUser.email}
              className="admin-input"
            />
          </div>

          <div className="admin-field">
            <label htmlFor="del-confirm-password" className="admin-label">
              CURRENT PASSPHRASE
            </label>
            <input
              id="del-confirm-password"
              type="password"
              required
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              className="admin-input"
            />
          </div>
        </form>
      </AdminDialog>
    </div>
  );
}

