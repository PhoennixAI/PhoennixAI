'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  Unlock,
  Users,
  Copy,
  Check,
  Eye,
  EyeOff,
} from 'lucide-react';
import AdminDialog from './AdminDialog';
import TablePagination from './TablePagination';
import TimelineFilterPopover from './TimelineFilterPopover';
import { useAdminToast } from './AdminToastProvider';
import { truncateText } from '@/lib/sanitize-html';

interface SecurityTabProps {
  currentUser: {
    id: string;
    email: string;
    fullName: string;
    role: string;
    twoFactorEnabled: boolean;
  };
  enforceTwoFactor?: boolean;
  onUserStateChanged: () => void;
  onNavigateTab?: (tab: string) => void;
  auditRefreshKey?: number;
}

interface AuditLogRow {
  id: string;
  action: string;
  ipAddress: string;
  userAgent?: string | null;
  details: string | null;
  createdAt: string;
  adminUser?: { email: string; fullName: string } | null;
}

interface LockedAccountRow {
  id: string;
  email: string;
  fullName: string;
  failedAttempts: number;
  lockoutUntil: string;
}

interface BlockedIpRow {
  ipAddress: string;
  failuresIn15m: number;
  isBlocked: boolean;
}

export default function SecurityTab({
  currentUser,
  enforceTwoFactor = false,
  onUserStateChanged,
  onNavigateTab,
  auditRefreshKey = 0,
}: SecurityTabProps) {
  const canManageLocks = currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN';
  const isSuperAdmin = currentUser.role === 'SUPER_ADMIN';
  const toast = useAdminToast();
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(currentUser.twoFactorEnabled);
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [auditTotalCount, setAuditTotalCount] = useState(0);
  const [auditPage, setAuditPage] = useState(1);
  const [auditPageSize, setAuditPageSize] = useState(15);
  const [lockedAccounts, setLockedAccounts] = useState<LockedAccountRow[]>([]);
  const [blockedIps, setBlockedIps] = useState<BlockedIpRow[]>([]);
  const [actionFilter, setActionFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedLog, setSelectedLog] = useState<AuditLogRow | null>(null);

  // 2FA Setup Dialog
  const [setupOpen, setSetupOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [manualKey, setManualKey] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [copiedCodes, setCopiedCodes] = useState(false);
  const [twoFaError, setTwoFaError] = useState('');
  const [twoFaBusy, setTwoFaBusy] = useState(false);

  // Disable 2FA Dialog
  const [disableOpen, setDisableOpen] = useState(false);
  const [disablePassword, setDisablePassword] = useState('');
  const [disableCode, setDisableCode] = useState('');

  // Change Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const applyAuditTimeline = (days: number | null) => {
    setAuditPage(1);
    if (days === null) {
      setDateFrom('');
      setDateTo('');
      return;
    }
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);
    setDateFrom(start.toISOString().slice(0, 10));
    setDateTo(end.toISOString().slice(0, 10));
  };

  const loadSecurity = useCallback(async () => {
    const params = new URLSearchParams();
    if (actionFilter.trim()) params.set('action', actionFilter.trim());
    if (dateFrom) params.set('from', dateFrom);
    if (dateTo) params.set('to', dateTo);
    params.set('page', String(auditPage));
    params.set('pageSize', String(auditPageSize));

    const secRes = await fetch(`/api/admin/security?${params.toString()}`);

    if (secRes.ok) {
      const secData = await secRes.json();
      setAuditLogs(secData.auditLogs || []);
      setAuditTotalCount(
        secData.auditTotalCount ?? (secData.auditLogs ? secData.auditLogs.length : 0)
      );
      setLockedAccounts(secData.lockedAccounts || []);
      setBlockedIps(secData.blockedIps || []);
    }
  }, [actionFilter, dateFrom, dateTo, auditPage, auditPageSize]);

  useEffect(() => {
    loadSecurity();
  }, [loadSecurity, auditRefreshKey]);

  useEffect(() => {
    setTwoFactorEnabled(currentUser.twoFactorEnabled);
  }, [currentUser.twoFactorEnabled]);

  const start2faSetup = async () => {
    setTwoFaError('');
    setBackupCodes(null);
    setVerifyCode('');
    setTwoFaBusy(true);
    try {
      const res = await fetch('/api/admin/2fa/setup', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setTwoFaError(data.error || 'Could not initialize 2FA enrollment.');
        return;
      }
      setQrDataUrl(data.qrDataUrl);
      setManualKey(data.manualKey);
      setSetupOpen(true);
    } finally {
      setTwoFaBusy(false);
    }
  };

  const confirmEnable2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    setTwoFaError('');
    setTwoFaBusy(true);
    try {
      const res = await fetch('/api/admin/2fa/enable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: verifyCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTwoFaError(data.error || 'Verification failed.');
        return;
      }
      setTwoFactorEnabled(true);
      setBackupCodes(data.backupCodes || []);
      onUserStateChanged();
      await loadSecurity();
    } finally {
      setTwoFaBusy(false);
    }
  };

  const confirmDisable2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    setTwoFaError('');
    setTwoFaBusy(true);
    try {
      const res = await fetch('/api/admin/2fa/disable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: disablePassword, code: disableCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTwoFaError(data.error || 'Unable to disable 2FA.');
        return;
      }
      setTwoFactorEnabled(false);
      setDisableOpen(false);
      setDisablePassword('');
      setDisableCode('');
      toast.success('Two-Factor Authentication has been disabled on this account.');
      onUserStateChanged();
      await loadSecurity();
    } finally {
      setTwoFaBusy(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || 'Unable to change passphrase.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    toast.success('Passphrase updated and previous sessions invalidated.');
    await loadSecurity();
  };

  const handleUnlock = async (payload: { target: 'account'; adminUserId: string } | { target: 'ip'; ipAddress: string }) => {
    const res = await fetch('/api/admin/security/unlock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      toast.success(
        payload.target === 'account'
          ? 'Unlocked administrator account.'
          : `Cleared lockout block for IP ${payload.ipAddress}.`
      );
    } else {
      toast.error('Could not clear security lock.');
    }
    await loadSecurity();
    onUserStateChanged();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Split: 2FA Control + Passphrase Rotation */}
      <div className="admin-split-grid">
        <section className="admin-card" aria-labelledby="sec-2fa-heading">
          <div className="admin-card-header">
            <h2 id="sec-2fa-heading" className="admin-card-title">
              TWO-FACTOR AUTHENTICATION (2FA)
            </h2>
            <span className={`admin-badge ${twoFactorEnabled ? 'badge-success' : 'badge-danger'}`}>
              {twoFactorEnabled ? 'ENABLED (TOTP)' : 'NOT ENROLLED'}
            </span>
          </div>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem' }}>
            Enforce time-based one-time passcodes (RFC 6238) via Google Authenticator, Authy, or
            1Password in addition to your passphrase.
          </p>

          {twoFactorEnabled ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div className="admin-alert admin-alert-success" style={{ flex: 1 }}>
                <ShieldCheck size={18} style={{ flexShrink: 0 }} />
                <span>Hardware / TOTP Authenticator protection is active on this account.</span>
              </div>
              {enforceTwoFactor ? (
                <span className="admin-badge badge-olive">ENFORCED BY WORKSPACE POLICY</span>
              ) : (
                <button
                  type="button"
                  className="admin-btn-danger"
                  onClick={() => {
                    setTwoFaError('');
                    setDisableOpen(true);
                  }}
                >
                  Disable 2FA
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div className="admin-alert admin-alert-warn" style={{ flex: 1 }}>
                <ShieldAlert size={18} style={{ flexShrink: 0 }} />
                <span>Enroll 2FA now to harden administrator sign-in against credential reuse.</span>
              </div>
              <button
                type="button"
                className="admin-btn-primary"
                disabled={twoFaBusy}
                onClick={start2faSetup}
              >
                <KeyRound size={14} /> {twoFaBusy ? 'GENERATING...' : 'Enable 2FA'}
              </button>
            </div>
          )}
        </section>

        <section className="admin-card" aria-labelledby="sec-pw-heading">
          <h2 id="sec-pw-heading" className="admin-card-title">
            ROTATE PASSPHRASE
          </h2>

          <form onSubmit={handlePasswordChange} className="admin-form">
            <div className="admin-field">
              <label htmlFor="sec-cur-pw" className="admin-label">
                CURRENT PASSPHRASE
              </label>
              <input
                id="sec-cur-pw"
                type="password"
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="sec-new-pw" className="admin-label">
                NEW PASSPHRASE (12+ CHARS, MIXED + SYMBOL)
              </label>
              <div className="admin-input-wrap">
                <input
                  id="sec-new-pw"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="admin-input admin-input-with-toggle"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="admin-pass-toggle"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="admin-btn-primary">
              Update Passphrase
            </button>
          </form>
        </section>
      </div>

      {/* Brute-Force Lockouts & Rate-Limited IPs */}
      <section className="admin-card" aria-labelledby="sec-locks-heading">
        <div className="admin-card-header">
          <h2 id="sec-locks-heading" className="admin-card-title">
            BRUTE-FORCE SHIELD &amp; ACTIVE LOCKOUTS
          </h2>
          <span className="admin-badge badge-neutral">
            THRESHOLD: 5 FAILURES / ACCOUNT • 10 FAILURES / IP
          </span>
        </div>

        {lockedAccounts.length === 0 && blockedIps.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>
            No accounts or client IPs are currently locked out.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {lockedAccounts.map((acc) => (
              <div
                key={acc.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  border: '1px solid #f2b8b5',
                  background: '#fdf2f2',
                  borderRadius: '4px',
                  gap: '12px',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <strong>LOCKED ACCOUNT: {acc.email}</strong>
                  <div style={{ fontSize: '0.82rem', color: '#8c1d18' }}>
                    {acc.failedAttempts} consecutive failures • Locked until{' '}
                    {new Date(acc.lockoutUntil).toLocaleTimeString()}
                  </div>
                </div>
                {canManageLocks && (
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={() => handleUnlock({ target: 'account', adminUserId: acc.id })}
                  >
                    <Unlock size={13} /> Unlock Account
                  </button>
                )}
              </div>
            ))}

            {blockedIps.map((ip) => (
              <div
                key={ip.ipAddress}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  border: '1px solid var(--border-strong)',
                  background: 'var(--bg-sand)',
                  borderRadius: '4px',
                  gap: '12px',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <strong>IP ADDRESS: {ip.ipAddress}</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {ip.failuresIn15m} failed attempts in last 15m (
                    {ip.isBlocked ? 'RATE LIMITED' : 'ELEVATED'})
                  </div>
                </div>
                {canManageLocks && (
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={() => handleUnlock({ target: 'ip', ipAddress: ip.ipAddress })}
                  >
                    <Unlock size={13} /> Clear IP Counter
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Dedicated Users & Soft-Delete Governance Shortcut */}
      {canManageLocks && (
        <section className="admin-card" aria-labelledby="sec-admins-heading">
          <div className="admin-card-header">
            <h2 id="sec-admins-heading" className="admin-card-title">
              ADMIN USERS &amp; SOFT-DELETE GOVERNANCE
            </h2>
            {onNavigateTab && (
              <button
                type="button"
                className="admin-btn-primary"
                onClick={() => onNavigateTab('users')}
              >
                <Users size={14} /> Open Users &amp; Access
              </button>
            )}
          </div>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', margin: 0 }}>
            Invite-only admin onboarding (<code>VIEWER</code>, <code>EDITOR</code>,{' '}
            <code>ADMIN</code>, <code>SUPER_ADMIN</code>), role lifecycle controls, and{' '}
            <code>SUPER_ADMIN</code> deleted-record restoration are managed in the dedicated{' '}
            <strong>Users &amp; Access</strong> workspace.
          </p>
        </section>
      )}

      {/* Immutable Audit Trail */}
      <section className="admin-card" aria-labelledby="sec-audit-heading">
        <div className="admin-card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h2 id="sec-audit-heading" className="admin-card-title">
              SECURITY AUDIT LOG
            </h2>
            <span className="admin-badge badge-neutral">
              {isSuperAdmin ? 'ALL WORKSPACE LOGS (SUPER ADMIN)' : 'YOUR PERSONAL LOGS ONLY'}
            </span>
          </div> 
        </div>

        <div className="admin-filter-pills" role="tablist" aria-label="Quick audit event filter">
          {[
            { label: 'All Events', value: '' },
            { label: 'Page Views', value: 'PAGE_VIEW' },
            { label: 'Record Views', value: 'RECORD_VIEWED' },
            { label: 'Auth & 2FA', value: 'LOGIN' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={`admin-filter-pill ${actionFilter === preset.value ? 'active' : ''}`}
              onClick={() => {
                setActionFilter(preset.value);
                setAuditPage(1);
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="admin-toolbar">
          <input
            type="search"
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setAuditPage(1);
            }}
            placeholder="Search action, page, details, or IP (e.g. PAGE_VIEW, Career Roles, LOGIN)..."
            className="admin-input"
            style={{ flex: '1 1 240px', maxWidth: '580px', height: '30px' }}
          />

          <div className="admin-toolbar-actions">
            <TimelineFilterPopover
              style={{height: '30px'}}
              idPrefix="audit"
              dateFrom={dateFrom}
              dateTo={dateTo}
              onChangeDateFrom={(val) => {
                setDateFrom(val);
                setAuditPage(1);
              }}
              onChangeDateTo={(val) => {
                setDateTo(val);
                setAuditPage(1);
              }}
              onApplyPreset={applyAuditTimeline}
            />
          </div>
        </div>

        <div tabIndex={0} role="region" aria-label="Security audit log" className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Action</th>
                <th>Actor</th>
                <th>IP Address</th>
                <th>Details</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No audit events match your filter or date range.
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={log.id}>
                    <th scope="row" style={{ fontSize: '0.73rem', whiteSpace: 'nowrap' }}>
                      {new Date(log.createdAt).toLocaleString()}
                    </th>
                    <td data-label="Action">
                      <span
                        className={`admin-badge ${
                          log.action.includes('FAILED') || log.action.includes('LOCK')
                            ? 'badge-danger'
                            : log.action.includes('SUCCESS') || log.action.includes('ENABLED')
                            ? 'badge-success'
                            : log.action === 'PAGE_VIEW' || log.action === 'RECORD_VIEWED'
                            ? 'badge-slate'
                            : 'badge-neutral'
                        }`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td data-label="Actor">{log.adminUser?.email || '—'}</td>
                    <td data-label="IP">{log.ipAddress}</td>
                    <td
                      data-label="Details"
                      title={log.details || undefined}
                      style={{ maxWidth: '320px', fontSize: '0.84rem' }}
                    >
                      {log.details ? truncateText(log.details, 75) : '—'}
                    </td>
                    <td data-label="Actions">
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        style={{ padding: '5px 10px' }}
                        onClick={() => setSelectedLog(log)}
                      >
                        <Eye size={13} /> View Log
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          page={auditPage}
          pageSize={auditPageSize}
          totalCount={auditTotalCount}
          onPageChange={setAuditPage}
          onPageSizeChange={(next) => {
            setAuditPageSize(next);
            setAuditPage(1);
          }}
          itemLabel="audit events"
        />
      </section>

      {/* 2FA Setup Dialog */}
      <AdminDialog
        open={setupOpen}
        onClose={() => setSetupOpen(false)}
        title={backupCodes ? 'SAVE RECOVERY BACKUP CODES' : 'ENROLL TWO-FACTOR AUTHENTICATION'}
        maxWidth="540px"
        footer={
          backupCodes ? (
            <button
              type="button"
              className="admin-btn-primary"
              onClick={() => setSetupOpen(false)}
            >
              Done
            </button>
          ) : (
            <>
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => setSetupOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                form="enable-2fa-form"
                className="admin-btn-primary"
                disabled={twoFaBusy}
              >
                {twoFaBusy ? 'VERIFYING...' : 'Verify & Activate 2FA'}
              </button>
            </>
          )
        }
      >
        {backupCodes ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="admin-alert admin-alert-success">
              2FA is now active! Store these 8 single-use emergency recovery codes in a password
              manager. They will never be displayed again.
            </div>

            <div className="admin-backup-grid">
              {backupCodes.map((c) => (
                <div key={c} className="admin-backup-code">
                  {c}
                </div>
              ))}
            </div>

            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => {
                navigator.clipboard.writeText(backupCodes.join('\n'));
                setCopiedCodes(true);
                toast.success('Recovery backup codes copied to clipboard.');
              }}
            >
              {copiedCodes ? <Check size={14} /> : <Copy size={14} />}
              {copiedCodes ? 'Copied All Codes' : 'Copy All Backup Codes'}
            </button>
          </div>
        ) : (
          <form id="enable-2fa-form" onSubmit={confirmEnable2fa} className="admin-form">
            {twoFaError && <div className="admin-alert admin-alert-error">{twoFaError}</div>}

            <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
              1. Scan this QR code with Google Authenticator, Authy, or 1Password:
            </p>

            {qrDataUrl && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '16px',
                  background: 'var(--bg-sand)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '4px',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrDataUrl} alt="2FA TOTP QR Code" width={190} height={190} />
                <div
                  style={{
                    fontFamily: "'Fira Code', var(--font-mono)",
                    fontSize: '0.72rem',
                    color: 'var(--dark-slate)',
                    wordBreak: 'break-all',
                    textAlign: 'center',
                  }}
                >
                  Manual key: <strong>{manualKey}</strong>
                </div>
              </div>
            )}

            <div className="admin-field">
              <label htmlFor="setup-totp-code" className="admin-label">
                2. ENTER 6-DIGIT VERIFICATION CODE
              </label>
              <input
                id="setup-totp-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="admin-otp-input"
              />
            </div>
          </form>
        )}
      </AdminDialog>

      {/* Disable 2FA Dialog */}
      <AdminDialog
        open={disableOpen}
        onClose={() => setDisableOpen(false)}
        title="DISABLE TWO-FACTOR AUTHENTICATION"
        maxWidth="480px"
        footer={
          <>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => setDisableOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="disable-2fa-form"
              className="admin-btn-danger"
              disabled={twoFaBusy}
            >
              Confirm Disable 2FA
            </button>
          </>
        }
      >
        <form id="disable-2fa-form" onSubmit={confirmDisable2fa} className="admin-form">
          {twoFaError && <div className="admin-alert admin-alert-error">{twoFaError}</div>}
          <div className="admin-field">
            <label htmlFor="dis-pw" className="admin-label">
              CURRENT PASSPHRASE
            </label>
            <input
              id="dis-pw"
              type="password"
              required
              value={disablePassword}
              onChange={(e) => setDisablePassword(e.target.value)}
              className="admin-input"
            />
          </div>
          <div className="admin-field">
            <label htmlFor="dis-otp" className="admin-label">
              CURRENT 6-DIGIT TOTP OR BACKUP CODE
            </label>
            <input
              id="dis-otp"
              required
              value={disableCode}
              onChange={(e) => setDisableCode(e.target.value)}
              className="admin-input"
            />
          </div>
        </form>
      </AdminDialog>

      {/* View Log Detail Dialog */}
      <AdminDialog
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        title="SECURITY AUDIT LOG ENTRY"
        maxWidth="640px"
        footer={
          <button
            type="button"
            className="admin-btn-primary"
            onClick={() => setSelectedLog(null)}
          >
            Close
          </button>
        }
      >
        {selectedLog && (
          <>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span className="admin-badge badge-olive">{selectedLog.action}</span>
              <span className="admin-badge badge-neutral">IP: {selectedLog.ipAddress}</span>
            </div>

            <div className="admin-detail-grid">
              <div>
                <div className="admin-detail-key">LOG EVENT ID</div>
                <div className="admin-detail-val">{selectedLog.id}</div>
              </div>
              <div>
                <div className="admin-detail-key">ACTOR ACCOUNT</div>
                <div className="admin-detail-val">
                  {selectedLog.adminUser
                    ? `${selectedLog.adminUser.fullName} (${selectedLog.adminUser.email})`
                    : 'System / Unauthenticated'}
                </div>
              </div>
              <div>
                <div className="admin-detail-key">TIMESTAMP (LOCAL)</div>
                <div className="admin-detail-val">
                  {new Date(selectedLog.createdAt).toLocaleString()}
                </div>
              </div>
              <div>
                <div className="admin-detail-key">TIMESTAMP (ISO UTC)</div>
                <div className="admin-detail-val">
                  {new Date(selectedLog.createdAt).toISOString()}
                </div>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <div className="admin-detail-key">RECORDED DETAILS</div>
                <div className="admin-detail-val">{selectedLog.details || '—'}</div>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <div className="admin-detail-key">USER AGENT</div>
                <div className="admin-detail-val">{selectedLog.userAgent || '—'}</div>
              </div>
            </div>
          </>
        )}
      </AdminDialog>
    </div>
  );
}

