'use client';

import React, { useCallback, useEffect, useState, useRef } from 'react';
import {
  UserPlus,
  RotateCcw,
  Trash2,
  Mail,
  ShieldAlert,
  Lock,
  Check,
  ChevronDown,
  ShieldCheck,
  Shield,
} from 'lucide-react';
import AdminDialog from './AdminDialog';
import ConfirmDialog from './ConfirmDialog';
import TablePagination from './TablePagination';
import { useAdminToast } from './AdminToastProvider';
import { trackAdminView } from '@/lib/audit-client';
import { truncateText } from '@/lib/sanitize-html';

type RoleOption = 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR' | 'VIEWER';

interface AdminUserRow {
  id: string;
  email: string;
  fullName: string;
  role: RoleOption;
  isActive: boolean;
  twoFactorEnabled: boolean;
  failedAttempts: number;
  lockoutUntil: string | null;
  lastLoginAt: string | null;
  lastLoginIp: string | null;
  createdAt: string;
}

interface TrashItem {
  entityType: string;
  id: string;
  label: string;
  sublabel: string;
  deletedAt: string;
  deletedBy: string | null;
}

const ROLE_DESCRIPTIONS: { role: RoleOption; summary: string }[] = [
  {
    role: 'SUPER_ADMIN',
    summary: 'Full access, manage all admins, and restore or permanently purge deleted records.',
  },
  {
    role: 'ADMIN',
    summary: 'Invite Editor/Viewer/Admin, soft-delete records, send campaigns, and manage locks.',
  },
  {
    role: 'EDITOR',
    summary: 'Create/edit blog articles, case studies, careers, FAQs, site settings, and triage leads.',
  },
  {
    role: 'VIEWER',
    summary: 'Read-only access to dashboard KPIs, submissions, content, and campaigns.',
  },
];

const TRASH_FILTER_OPTIONS = [
  { key: 'ALL', label: 'All Records' },
  { key: 'submission', label: 'Submissions' },
  { key: 'post', label: 'Blog Posts' },
  { key: 'case-study', label: 'Case Studies' },
  { key: 'career', label: 'Career Roles' },
  { key: 'white-label', label: 'White-Label' },
  { key: 'faq', label: 'FAQs' },
  { key: 'team-member', label: 'Team Members' },
  { key: 'demo-slide', label: 'Demo Slides' },
  { key: 'demo-item', label: 'Demo Products' },
  { key: 'campaign', label: 'Campaigns' },
  { key: 'admin-user', label: 'Admin Users' },
];

interface RoleConfig {
  role: RoleOption;
  label: string;
  badgeClass: string;
  tagline: string;
  description: string;
  permissions: string[];
}

const ROLE_CONFIGS: RoleConfig[] = [
  {
    role: 'VIEWER',
    label: 'Viewer',
    badgeClass: 'badge-neutral',
    tagline: 'Read-only dashboard visibility',
    description:
      'Can inspect dashboard analytics, view inbound contact triage, browse published articles and audit logs. Cannot create, edit, delete, or send campaigns.',
    permissions: ['View Analytics', 'Read Submissions', 'Audit Log Viewer', 'No Mutations'],
  },
  {
    role: 'EDITOR',
    label: 'Content Editor',
    badgeClass: 'badge-olive',
    tagline: 'Content authoring & lead triage',
    description:
      'Can author, edit, and publish blog posts, case studies, career roles, FAQs, and triage inbound contact leads. Cannot delete records or send campaigns.',
    permissions: ['Author & Edit Content', 'Triage Inbound Leads', 'Site Settings', 'No Delete'],
  },
  {
    role: 'ADMIN',
    label: 'Administrator',
    badgeClass: 'badge-slate',
    tagline: 'Operations, campaigns & soft delete',
    description:
      'Full operational access. Can invite administrators, soft-delete records to the Recovery Bin, dispatch email campaigns, and unlock security lockouts.',
    permissions: ['Invite Admins/Editors', 'Soft-Delete to Bin', 'Send Campaigns', 'Unlock Accounts'],
  },
  {
    role: 'SUPER_ADMIN',
    label: 'Super Administrator',
    badgeClass: 'badge-olive',
    tagline: 'Full platform governance & record restore',
    description:
      'Complete governance. Can manage all admin accounts, restore soft-deleted records from the Recovery Bin, or permanently purge them.',
    permissions: ['Full Platform Control', 'Restore from Bin', 'Permanent Purge', 'Manage All Roles'],
  },
];

function AdminRoleSelect({
  value,
  onChange,
  isSuperAdmin,
  id = 'usr-inv-role',
}: {
  value: RoleOption;
  onChange: (val: RoleOption) => void;
  isSuperAdmin: boolean;
  id?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [placement, setPlacement] = useState<'bottom' | 'top'>('top');
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const availableRoles = isSuperAdmin
    ? ROLE_CONFIGS
    : ROLE_CONFIGS.filter((r) => r.role !== 'SUPER_ADMIN');

  const currentRole =
    availableRoles.find((r) => r.role === value) || availableRoles[0];

  const toggleOpen = () => {
    if (!isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      // If space below is constrained or space above is larger, open upwards so it floats cleanly
      if (spaceBelow < 300 && spaceAbove > 180) {
        setPlacement('top');
      } else {
        setPlacement('bottom');
      }
    }
    setIsOpen((prev) => !prev);
  };

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="admin-role-select-wrap" ref={containerRef}>
      <input type="hidden" id={id} name="role" value={value} />

      <div className="admin-role-trigger-anchor">
        <button
          ref={triggerRef}
          type="button"
          id={`${id}-btn`}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-label={`Selected role: ${currentRole.label}. Click to choose role.`}
          onClick={toggleOpen}
          className={`admin-role-select-trigger ${isOpen ? 'is-open' : ''}`}
        >
          <div className="admin-role-select-trigger-content">
            <span className={`admin-badge ${currentRole.badgeClass}`}>
              {currentRole.role}
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', minWidth: 0 }}>
              <span style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--dark-charcoal)' }}>
                {currentRole.label}
              </span>
              <span
                style={{
                  fontSize: '0.76rem',
                  color: 'var(--text-muted)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {currentRole.tagline}
              </span>
            </div>
          </div>
          <ChevronDown
            size={16}
            style={{
              flexShrink: 0,
              color: 'var(--dark-slate)',
              transition: 'transform 0.2s ease',
              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          />
        </button>

        {isOpen && (
          <div
            role="listbox"
            aria-labelledby={`${id}-btn`}
            className={`admin-role-dropdown-popover placement-${placement}`}
          >
            {availableRoles.map((item) => {
              const isSelected = item.role === value;
              return (
                <button
                  key={item.role}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(item.role);
                    setIsOpen(false);
                  }}
                  className={`admin-role-option-btn ${isSelected ? 'is-active' : ''}`}
                >
                  <div className="admin-role-option-head">
                    <div className="admin-role-option-title">
                      <span className={`admin-badge ${item.badgeClass}`}>
                        {item.role}
                      </span>
                      <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--dark-charcoal)' }}>
                        {item.label}
                      </span>
                    </div>
                    {isSelected && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', color: '#4b4a16' }}>
                        <Check size={16} />
                      </span>
                    )}
                  </div>
                  <div className="admin-role-option-desc">{item.description}</div>
                  <div className="admin-role-option-tags">
                    {item.permissions.map((p) => (
                      <span key={p} className="admin-role-mini-pill">
                        {p}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="admin-role-summary-box">
        <div className="admin-role-summary-header">
          {currentRole.role === 'SUPER_ADMIN' ? (
            <ShieldAlert size={14} style={{ color: 'var(--primary-olive)' }} />
          ) : currentRole.role === 'ADMIN' ? (
            <ShieldCheck size={14} style={{ color: 'var(--dark-slate)' }} />
          ) : (
            <Shield size={14} style={{ color: 'var(--text-muted)' }} />
          )}
          <span>Assigned Capabilities &bull; {currentRole.label}</span>
        </div>
        <p className="admin-role-summary-text">{currentRole.description}</p>
      </div>
    </div>
  );
}

export default function UsersManagementTab({
  currentUser,
  onChanged,
}: {
  currentUser: { id: string; email: string; role: string };
  onChanged: () => void;
}) {
  const isSuperAdmin = currentUser.role === 'SUPER_ADMIN';
  const toast = useAdminToast();
  const [subTab, setSubTab] = useState<'team' | 'trash'>('team');

  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [trashItems, setTrashItems] = useState<TrashItem[]>([]);
  const [trashFilter, setTrashFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [userPage, setUserPage] = useState(1);
  const [userPageSize, setUserPageSize] = useState(10);
  const [trashPage, setTrashPage] = useState(1);
  const [trashPageSize, setTrashPageSize] = useState(10);
  const [deleteUserTarget, setDeleteUserTarget] = useState<AdminUserRow | null>(null);
  const [purgeTarget, setPurgeTarget] = useState<TrashItem | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  // Invite Admin Dialog
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<RoleOption>('EDITOR');
  const [inviteError, setInviteError] = useState('');
  const [inviteBusy, setInviteBusy] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const requests: Promise<Response>[] = [fetch('/api/admin/users')];
      if (isSuperAdmin) {
        const qs =
          trashFilter !== 'ALL' ? `?entityType=${encodeURIComponent(trashFilter)}` : '';
        requests.push(fetch(`/api/admin/trash${qs}`));
      }

      const [usersRes, trashRes] = await Promise.all(requests);
      if (usersRes.ok) {
        const uData = await usersRes.json();
        setUsers(uData.users || []);
      }
      if (trashRes && trashRes.ok) {
        const tData = await trashRes.json();
        setTrashItems(tData.items || []);
      }
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin, trashFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError('');
    setInviteBusy(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: inviteName,
          email: inviteEmail,
          role: inviteRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setInviteError(data.error || 'Could not invite administrator.');
        return;
      }
      setInviteOpen(false);
      setInviteName('');
      setInviteEmail('');
      setInviteRole('EDITOR');
      toast.success(
        `Invited ${data.user.email} as ${data.user.role}. Activation link dispatched via ${data.deliveryMode === 'resend' ? 'Resend' : 'server console fallback'}.`
      );
      await loadData();
      onChanged();
    } catch {
      setInviteError('Network error inviting administrator.');
    } finally {
      setInviteBusy(false);
    }
  };

  const handleUserPatch = async (
    user: AdminUserRow,
    payload: { isActive?: boolean; role?: RoleOption; revokeSessions?: boolean; resendInvite?: boolean },
    successMsg: string
  ) => {
    const res = await fetch(`/api/admin/users/${user.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || 'Update rejected.');
      return;
    }
    toast.success(successMsg);
    await loadData();
    onChanged();
  };

  const confirmSoftDeleteUser = async () => {
    if (!deleteUserTarget) return;
    const targetEmail = deleteUserTarget.email;
    setConfirmBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${deleteUserTarget.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setDeleteUserTarget(null);
        toast.error(data.error || 'Could not remove administrator.');
        return;
      }
      setDeleteUserTarget(null);
      toast.success(`Soft-deleted administrator ${targetEmail}.`);
      await loadData();
      onChanged();
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleRestoreRecord = async (item: TrashItem) => {
    const res = await fetch('/api/admin/trash/restore', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entityType: item.entityType, id: item.id }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || 'Could not restore record.');
      return;
    }
    toast.success(`Restored ${item.entityType}: ${data.restoredLabel}`);
    await loadData();
    onChanged();
  };

  const confirmPurgeRecord = async () => {
    if (!purgeTarget) return;
    const targetLabel = purgeTarget.label;
    setConfirmBusy(true);
    try {
      const res = await fetch('/api/admin/trash/purge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entityType: purgeTarget.entityType, id: purgeTarget.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPurgeTarget(null);
        toast.error(data.error || 'Could not purge record.');
        return;
      }
      setPurgeTarget(null);
      toast.success(`Permanently purged "${targetLabel}".`);
      await loadData();
      onChanged();
    } finally {
      setConfirmBusy(false);
    }
  };

  const pagedUsers = users.slice((userPage - 1) * userPageSize, userPage * userPageSize);
  const pagedTrash = trashItems.slice((trashPage - 1) * trashPageSize, trashPage * trashPageSize);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Role Matrix Summary */}
      <section className="admin-card" aria-label="Role permission levels">
        <div className="admin-card-header">
          <div className="admin-filter-pills">
            <button
              type="button"
              className={`admin-filter-pill ${subTab === 'team' ? 'active' : ''}`}
              onClick={() => {
                setSubTab('team');
                void trackAdminView({
                  kind: 'PAGE_VIEW',
                  pageKey: 'users',
                  subSection: 'Team Directory',
                });
              }}
            >
              Team &amp; Invitations ({users.length})
            </button>
            {isSuperAdmin && (
              <button
                type="button"
                className={`admin-filter-pill ${subTab === 'trash' ? 'active' : ''}`}
                onClick={() => {
                  setSubTab('trash');
                  void trackAdminView({
                    kind: 'PAGE_VIEW',
                    pageKey: 'users',
                    subSection: 'Super Admin Recovery Bin',
                  });
                }}
              >
                Restore Deleted Records ({trashItems.length})
              </button>
            )}
          </div>

          {subTab === 'team' && (
            <button
              type="button"
              className="admin-btn-primary"
              onClick={() => {
                setInviteError('');
                setInviteOpen(true);
              }}
            >
              <UserPlus size={15} /> Invite Admin
            </button>
          )}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '10px',
          }}
        >
          {ROLE_DESCRIPTIONS.map((item) => (
            <div
              key={item.role}
              style={{
                padding: '10px 12px',
                background: 'var(--bg-sand)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '4px',
              }}
            >
              <span className="admin-badge badge-olive" style={{ marginBottom: '6px' }}>
                {item.role}
              </span>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                {item.summary}
              </p>
            </div>
          ))}
        </div>
      </section>

      {subTab === 'team' ? (
        <section className="admin-card" aria-labelledby="users-team-heading">
          <h2 id="users-team-heading" className="admin-card-title">
            INVITED ADMINISTRATORS (ZERO PUBLIC SIGN-UP)
          </h2>

          <div
            tabIndex={0}
            role="region"
            aria-label="Administrator directory"
            className="admin-table-wrapper"
          >
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name / Email</th>
                  <th>Role</th>
                  <th>Status &amp; 2FA</th>
                  <th>Last Access</th>
                  <th>Controls</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      Loading administrators...
                    </td>
                  </tr>
                ) : (
                  pagedUsers.map((u) => {
                    const isSelf = u.id === currentUser.id;
                    const lockedByHierarchy = !isSuperAdmin && u.role === 'SUPER_ADMIN';
                    const canManageTarget = !isSelf && !lockedByHierarchy;

                    return (
                      <tr key={u.id}>
                        <th scope="row">
                          <div>{u.fullName}</div>
                          <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                            {u.email}
                          </div>
                        </th>
                        <td data-label="Role">
                          {canManageTarget ? (
                            <select
                              aria-label={`Role for ${u.email}`}
                              value={u.role}
                              onChange={(e) =>
                                handleUserPatch(
                                  u,
                                  { role: e.target.value as RoleOption },
                                  `Updated role for ${u.email} to ${e.target.value}.`
                                )
                              }
                              className="admin-select"
                              style={{ width: 'auto', minWidth: '140px', padding: '6px 10px' }}
                            >
                              {isSuperAdmin && <option value="SUPER_ADMIN">SUPER_ADMIN</option>}
                              <option value="ADMIN">ADMIN</option>
                              <option value="EDITOR">EDITOR</option>
                              <option value="VIEWER">VIEWER</option>
                            </select>
                          ) : (
                            <span className="admin-badge badge-olive">{u.role}</span>
                          )}
                        </td>
                        <td data-label="Status & 2FA">
                          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                            <span
                              className={`admin-badge ${
                                u.isActive ? 'badge-slate' : 'badge-danger'
                              }`}
                            >
                              {u.isActive ? 'ACTIVE' : 'SUSPENDED'}
                            </span>
                            <span
                              className={`admin-badge ${
                                u.twoFactorEnabled ? 'badge-success' : 'badge-neutral'
                              }`}
                            >
                              {u.twoFactorEnabled ? '2FA ON' : '2FA OFF'}
                            </span>
                          </div>
                        </td>
                        <td data-label="Last Access" style={{ fontSize: '0.8rem' }}>
                          {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Pending activation'}
                        </td>
                        <td data-label="Controls">
                          {canManageTarget ? (
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className="admin-btn-secondary"
                                style={{ padding: '5px 9px' }}
                                title="Send fresh onboarding/reset link via Resend"
                                onClick={() =>
                                  handleUserPatch(
                                    u,
                                    { resendInvite: true },
                                    `Fresh activation link dispatched to ${u.email}.`
                                  )
                                }
                              >
                                <Mail size={12} /> Resend Link
                              </button>
                              <button
                                type="button"
                                className="admin-btn-secondary"
                                style={{ padding: '5px 9px' }}
                                onClick={() =>
                                  handleUserPatch(
                                    u,
                                    { isActive: !u.isActive },
                                    `${u.email} ${u.isActive ? 'suspended' : 'reactivated'}.`
                                  )
                                }
                              >
                                <Lock size={12} /> {u.isActive ? 'Suspend' : 'Activate'}
                              </button>
                              <button
                                type="button"
                                className="admin-btn-danger"
                                style={{ padding: '5px 9px' }}
                                onClick={() => setDeleteUserTarget(u)}
                              >
                                <Trash2 size={12} /> Delete
                              </button>
                            </div>
                          ) : (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {isSelf ? 'CURRENT SESSION' : 'PROTECTED'}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <TablePagination
            page={userPage}
            pageSize={userPageSize}
            totalCount={users.length}
            onPageChange={setUserPage}
            onPageSizeChange={(next) => {
              setUserPageSize(next);
              setUserPage(1);
            }}
            itemLabel="administrators"
          />
        </section>
      ) : (
        <section className="admin-card" aria-labelledby="users-trash-heading">
          <div className="admin-card-header">
            <h2 id="users-trash-heading" className="admin-card-title">
              SUPER ADMIN RECOVERY BIN (SOFT-DELETED RECORDS)
            </h2>
            <span className="admin-badge badge-olive">
              <ShieldAlert size={11} /> SUPER ADMIN EXCLUSIVE
            </span>
          </div>

          <div className="admin-filter-pills" role="tablist" aria-label="Filter deleted entity type">
            {TRASH_FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                className={`admin-filter-pill ${trashFilter === opt.key ? 'active' : ''}`}
                onClick={() => {
                  setTrashFilter(opt.key);
                  setTrashPage(1);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div tabIndex={0} role="region" aria-label="Soft-deleted records" className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Record</th>
                  <th>Entity Type</th>
                  <th>Deleted By</th>
                  <th>Deleted At</th>
                  <th>Recovery Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      Scanning soft-deleted archive...
                    </td>
                  </tr>
                ) : trashItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      No soft-deleted records waiting for restoration.
                    </td>
                  </tr>
                ) : (
                  pagedTrash.map((item) => (
                    <tr key={`${item.entityType}:${item.id}`}>
                      <th
                        scope="row"
                        title={item.label}
                        style={{ fontFamily: 'var(--font-serif)', maxWidth: '300px' }}
                      >
                        <div>{truncateText(item.label, 52)}</div>
                        <div
                          title={item.sublabel}
                          style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}
                        >
                          {truncateText(item.sublabel, 60)}
                        </div>
                      </th>
                      <td data-label="Type">
                        <span className="admin-badge badge-olive">{item.entityType}</span>
                      </td>
                      <td data-label="Deleted By" style={{ fontSize: '0.84rem' }}>
                        {item.deletedBy || '—'}
                      </td>
                      <td
                        data-label="Deleted At"
                        style={{ fontFamily: "'Fira Code', var(--font-mono)", fontSize: '0.74rem' }}
                      >
                        {new Date(item.deletedAt).toLocaleString()}
                      </td>
                      <td data-label="Recovery">
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            type="button"
                            className="admin-btn-primary"
                            style={{ padding: '6px 10px', fontSize: '0.7rem' }}
                            onClick={() => handleRestoreRecord(item)}
                          >
                            <RotateCcw size={12} /> Restore
                          </button>
                          <button
                            type="button"
                            className="admin-btn-danger"
                            style={{ padding: '6px 9px', fontSize: '0.7rem' }}
                            onClick={() => setPurgeTarget(item)}
                          >
                            <Trash2 size={12} /> Purge
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <TablePagination
            page={trashPage}
            pageSize={trashPageSize}
            totalCount={trashItems.length}
            onPageChange={setTrashPage}
            onPageSizeChange={(next) => {
              setTrashPageSize(next);
              setTrashPage(1);
            }}
            itemLabel="deleted records"
          />
        </section>
      )}

      <ConfirmDialog
        open={Boolean(deleteUserTarget)}
        title="CONFIRM ADMINISTRATOR SOFT DELETE"
        message={
          deleteUserTarget ? (
            <>
              Soft-delete administrator <strong>{deleteUserTarget.email}</strong> (
              {deleteUserTarget.role})? Their session will be revoked immediately, and only a{' '}
              <strong>SUPER_ADMIN</strong> can restore their account.
            </>
          ) : (
            ''
          )
        }
        confirmLabel="Move to Trash"
        busy={confirmBusy}
        onConfirm={confirmSoftDeleteUser}
        onCancel={() => setDeleteUserTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(purgeTarget)}
        title="CONFIRM PERMANENT PURGE"
        message={
          purgeTarget ? (
            <>
              Permanently purge <strong>{purgeTarget.label}</strong> ({purgeTarget.entityType})?
              This permanently deletes the record from the database and cannot be undone.
            </>
          ) : (
            ''
          )
        }
        confirmLabel="Permanently Purge"
        busy={confirmBusy}
        onConfirm={confirmPurgeRecord}
        onCancel={() => setPurgeTarget(null)}
      />

      {/* Invite Admin Dialog */}
      <AdminDialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="INVITE ADMINISTRATOR"
        maxWidth="540px"
        overflowVisible
        footer={
          <>
            <button
              type="button"
              className="admin-btn-secondary"
              style={{ height: '45px' }}
              onClick={() => setInviteOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="invite-user-form"
              className="admin-btn-primary"
              disabled={inviteBusy}
            >
              <Check size={14} /> {inviteBusy ? 'DISPATCHING...' : 'Send Invite'}
            </button>
          </>
        }
      >
        <form id="invite-user-form" onSubmit={handleInviteSubmit} className="admin-form">
          {inviteError && <div className="admin-alert admin-alert-error">{inviteError}</div>}

          <div className="admin-field">
            <label htmlFor="usr-inv-name" className="admin-label">
              FULL NAME
            </label>
            <input
              id="usr-inv-name"
              required
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              placeholder="e.g. Alex Mercer"
              className="admin-input"
            />
          </div>

          <div className="admin-field">
            <label htmlFor="usr-inv-email" className="admin-label">
              WORK EMAIL
            </label>
            <input
              id="usr-inv-email"
              type="email"
              spellCheck={false}
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="alex@phoennixai.com"
              className="admin-input"
            />
          </div>

          <div className="admin-field">
            <label htmlFor="usr-inv-role" className="admin-label">
              ACCESS ROLE
            </label>
            <AdminRoleSelect
              id="usr-inv-role"
              value={inviteRole}
              onChange={(role) => setInviteRole(role)}
              isSuperAdmin={isSuperAdmin}
            />
          </div>
        </form>
      </AdminDialog>
    </div>
  );
}

