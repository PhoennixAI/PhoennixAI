'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  Eye,
  Users,
  Download,
  ExternalLink,
} from 'lucide-react';
import AdminDialog from './AdminDialog';
import ConfirmDialog from './ConfirmDialog';
import RichTextEditor from './RichTextEditor';
import TablePagination from './TablePagination';
import SafeRichContent from '@/components/SafeRichContent';
import { useAdminToast } from './AdminToastProvider';
import { stripHtmlToText, truncateText } from '@/lib/sanitize-html';
import { trackAdminView } from '@/lib/audit-client';

interface CareerSubmissionRow {
  id: string;
  referenceCode: string;
  status: string;
  fullName: string | null;
  email: string | null;
  summary: string | null;
  payloadJson: string;
  cvFileName: string | null;
  cvFilePath: string | null;
  internalNotes: string | null;
  createdAt: string;
}

interface CareerRoleRow {
  id: string;
  slug: string;
  title: string;
  displayName: string;
  team: string;
  locationType: string;
  summary: string;
  deliverablesJson: string;
  isActive: boolean;
  sortOrder: number;
  applicantCount: number;
}

export default function CareersTab({
  onChanged,
  userRole,
}: {
  onChanged: () => void;
  userRole: string;
}) {
  const canEdit = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN' || userRole === 'EDITOR';
  const canDelete = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN';
  const toast = useAdminToast();
  const [items, setItems] = useState<CareerRoleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingRole, setViewingRole] = useState<CareerRoleRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CareerRoleRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Career Role Submissions Modal state
  const [subsRole, setSubsRole] = useState<CareerRoleRow | null>(null);
  const [careerSubs, setCareerSubs] = useState<CareerSubmissionRow[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [showAllSubs, setShowAllSubs] = useState(false);
  const [activeSub, setActiveSub] = useState<CareerSubmissionRow | null>(null);
  const [editSubStatus, setEditSubStatus] = useState('NEW');
  const [editSubNotes, setEditSubNotes] = useState('');
  const [savingSub, setSavingSub] = useState(false);

  const [title, setTitle] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [team, setTeam] = useState('Engineering');
  const [locationType, setLocationType] = useState('London, UK (Remote) / Full-time');
  const [summary, setSummary] = useState('');
  const [deliverablesText, setDeliverablesText] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadRoles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/careers');
      const data = await res.json();
      setItems(data.items || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setDisplayName('');
    setTeam('Engineering');
    setLocationType('London, UK (Remote) / Full-time');
    setSummary('');
    setDeliverablesText('Architect autonomous production pipelines\nLead client system integrations');
    setIsActive(true);
    setSortOrder(items.length + 1);
    setError('');
    setDialogOpen(true);
  };

  const openEdit = (role: CareerRoleRow) => {
    setEditingId(role.id);
    setTitle(role.title);
    setDisplayName(role.displayName);
    setTeam(role.team);
    setLocationType(role.locationType);
    setSummary(role.summary);
    try {
      const arr = JSON.parse(role.deliverablesJson);
      setDeliverablesText(Array.isArray(arr) ? arr.join('\n') : '');
    } catch {
      setDeliverablesText('');
    }
    setIsActive(role.isActive);
    setSortOrder(role.sortOrder);
    setError('');
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (stripHtmlToText(summary).length < 10) {
      setError('Role summary must contain at least 10 characters.');
      return;
    }

    setSaving(true);

    const deliverables = deliverablesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await fetch(
        editingId ? `/api/admin/careers/${editingId}` : '/api/admin/careers',
        {
          method: editingId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            displayName: displayName || title,
            team,
            locationType,
            summary,
            deliverables,
            isActive,
            sortOrder,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save role.');
        return;
      }
      setDialogOpen(false);
      toast.success(
        editingId
          ? `Updated role "${data.item?.displayName || displayName || title}".`
          : `Created role "${data.item?.displayName || displayName || title}".`
      );
      await loadRoles();
      onChanged();
    } catch {
      setError('Network error saving career role.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const deletedName = deleteTarget.displayName;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/careers/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        setDeleteTarget(null);
        toast.success(`Career role "${deletedName}" moved to trash.`);
        await loadRoles();
        onChanged();
      } else {
        setDeleteTarget(null);
        toast.error('Could not delete career role.');
      }
    } finally {
      setDeleting(false);
    }
  };

  const openRoleSubmissions = async (role: CareerRoleRow, logView = true) => {
    setSubsRole(role);
    setShowAllSubs(false);
    setActiveSub(null);
    setLoadingSubs(true);
    if (logView) {
      void trackAdminView({
        kind: 'RECORD_VIEWED',
        pageKey: 'careers',
        subSection: 'Career Role Submissions',
        resourceTitle: role.displayName,
      });
    }
    try {
      const res = await fetch('/api/admin/submissions?type=CAREER&pageSize=200');
      if (res.ok) {
        const data = await res.json();
        setCareerSubs(data.items || []);
      }
    } finally {
      setLoadingSubs(false);
    }
  };

  const handleSaveSubTriage = async () => {
    if (!activeSub || !subsRole) return;
    const applicantLabel = activeSub.fullName || activeSub.referenceCode;
    setSavingSub(true);
    try {
      const res = await fetch(`/api/admin/submissions/${activeSub.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: editSubStatus, internalNotes: editSubNotes }),
      });
      if (res.ok) {
        setActiveSub(null);
        toast.success(`Updated application for ${applicantLabel} (${editSubStatus}).`);
        await openRoleSubmissions(subsRole, false);
        onChanged();
      } else {
        toast.error('Could not update applicant triage.');
      }
    } finally {
      setSavingSub(false);
    }
  };

  const parseSubPayload = (raw: string): Record<string, string> => {
    try {
      return JSON.parse(raw) as Record<string, string>;
    } catch {
      return {};
    }
  };

  const pagedItems = items.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">ACTIVE OPERATIONS (CAREER ROLES)</h2>
        {canEdit && (
          <button type="button" className="admin-btn-primary" onClick={openCreate}>
            <Plus size={15} /> Add Role
          </button>
        )}
      </div>

      <div tabIndex={0} role="region" aria-label="Career roles table" className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Position</th>
              <th>Team</th>
              <th>Location / Type</th>
              <th>Applicants</th>
              <th>Visibility</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  Loading open positions...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  No career roles configured.
                </td>
              </tr>
            ) : (
              pagedItems.map((role) => (
                <tr key={role.id}>
                  <th scope="row" title={role.displayName} style={{ maxWidth: '240px' }}>
                    {truncateText(role.displayName, 44)}
                  </th>
                  <td data-label="Team" title={role.team}>
                    {truncateText(role.team, 30)}
                  </td>
                  <td data-label="Location / Type" title={role.locationType}>
                    {truncateText(role.locationType, 30)}
                  </td>
                  <td data-label="Applicants">
                    <button
                      type="button"
                      className="admin-badge badge-slate"
                      style={{ cursor: 'pointer' }}
                      onClick={() => void openRoleSubmissions(role)}
                      title={`View submissions for ${role.displayName}`}
                    >
                      <Users size={11} /> {role.applicantCount} Submissions
                    </button>
                  </td>
                  <td data-label="Visibility">
                    <span className={`admin-badge ${role.isActive ? 'badge-success' : 'badge-neutral'}`}>
                      {role.isActive ? 'OPEN' : 'CLOSED'}
                    </span>
                  </td>
                  <td data-label="Actions">
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        style={{ padding: '6px 10px' }}
                        onClick={() => {
                          setViewingRole(role);
                          void trackAdminView({
                            kind: 'RECORD_VIEWED',
                            pageKey: 'careers',
                            subSection: 'Career Role',
                            resourceTitle: role.displayName,
                          });
                        }}
                      >
                        <Eye size={13} /> View
                      </button>
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        style={{ padding: '6px 10px' }}
                        onClick={() => void openRoleSubmissions(role)}
                      >
                        <Users size={13} /> Submissions
                      </button>
                      {canEdit && (
                        <button
                          type="button"
                          className="admin-btn-secondary"
                          style={{ padding: '6px 10px' }}
                          onClick={() => openEdit(role)}
                        >
                          <Pencil size={13} /> Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          className="admin-btn-danger"
                          style={{ padding: '6px 9px' }}
                          onClick={() => setDeleteTarget(role)}
                          aria-label={`Delete ${role.displayName}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <TablePagination
        page={page}
        pageSize={pageSize}
        totalCount={items.length}
        onPageChange={setPage}
        onPageSizeChange={(next) => {
          setPageSize(next);
          setPage(1);
        }}
        itemLabel="roles"
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="CONFIRM CAREER ROLE SOFT DELETE"
        message={
          deleteTarget ? (
            <>
              Move career role <strong>{deleteTarget.displayName}</strong> to the deleted records
              archive? Applicants previously submitted remain preserved in Inbound Triage.
            </>
          ) : (
            ''
          )
        }
        confirmLabel="Move to Trash"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* View Career Role Modal */}
      <AdminDialog
        open={Boolean(viewingRole)}
        onClose={() => setViewingRole(null)}
        title={viewingRole ? viewingRole.displayName : 'VIEW CAREER ROLE'}
        maxWidth="700px"
        footer={
          <>
            {viewingRole && (
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => {
                  const target = viewingRole;
                  setViewingRole(null);
                  void openRoleSubmissions(target);
                }}
              >
                <Users size={13} /> View Submissions ({viewingRole.applicantCount})
              </button>
            )}
            {viewingRole && canEdit && (
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => {
                  const target = viewingRole;
                  setViewingRole(null);
                  openEdit(target);
                }}
              >
                <Pencil size={13} /> Edit Role
              </button>
            )}
            <button
              type="button"
              className="admin-btn-primary"
              onClick={() => setViewingRole(null)}
            >
              Close
            </button>
          </>
        }
      >
        {viewingRole && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span className="admin-badge badge-olive">{viewingRole.team}</span>
              <span className="admin-badge badge-neutral">{viewingRole.locationType}</span>
              <span
                className={`admin-badge ${
                  viewingRole.isActive ? 'badge-success' : 'badge-neutral'
                }`}
              >
                {viewingRole.isActive ? 'OPEN' : 'CLOSED'}
              </span>
            </div>

            <div>
              <div className="admin-detail-key" style={{ marginBottom: '6px' }}>
                ROLE SCOPE SUMMARY
              </div>
              <SafeRichContent html={viewingRole.summary} />
            </div>

            <div>
              <div className="admin-detail-key" style={{ marginBottom: '6px' }}>
                KEY DELIVERABLES
              </div>
              <ul style={{ paddingLeft: '18px', margin: 0, display: 'grid', gap: '6px' }}>
                {(() => {
                  try {
                    const arr = JSON.parse(viewingRole.deliverablesJson);
                    return Array.isArray(arr)
                      ? arr.map((d: string, i: number) => <li key={i}>{d}</li>)
                      : null;
                  } catch {
                    return null;
                  }
                })()}
              </ul>
            </div>
          </div>
        )}
      </AdminDialog>

      {/* Career Role Submissions Viewer & Triage Modal */}
      <AdminDialog
        open={Boolean(subsRole)}
        onClose={() => {
          setSubsRole(null);
          setActiveSub(null);
        }}
        title={subsRole ? `SUBMISSIONS · ${subsRole.displayName}` : 'ROLE SUBMISSIONS'}
        maxWidth="840px"
        footer={
          <button
            type="button"
            className="admin-btn-primary"
            onClick={() => {
              setSubsRole(null);
              setActiveSub(null);
            }}
          >
            Close
          </button>
        }
      >
        {subsRole &&
          (() => {
            const matchedSubs = careerSubs.filter((sub) => {
              const target = `${sub.summary ?? ''} ${sub.payloadJson}`.toLowerCase();
              return (
                target.includes(subsRole.displayName.toLowerCase()) ||
                target.includes(subsRole.title.toLowerCase())
              );
            });
            const visibleSubs = showAllSubs ? careerSubs : matchedSubs;

            if (activeSub) {
              const payload = parseSubPayload(activeSub.payloadJson);
              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="admin-inline-link"
                      onClick={() => setActiveSub(null)}
                    >
                      &larr; Back to submissions list
                    </button>
                    <span className="admin-badge badge-olive">{activeSub.referenceCode}</span>
                  </div>

                  <div className="admin-detail-grid">
                    <div>
                      <div className="admin-detail-key">APPLICANT NAME</div>
                      <div className="admin-detail-val">
                        {activeSub.fullName || payload.fullName || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="admin-detail-key">EMAIL</div>
                      <div className="admin-detail-val">
                        {activeSub.email || payload.email || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="admin-detail-key">APPLIED POSITION</div>
                      <div className="admin-detail-val">{payload.position || '—'}</div>
                    </div>
                    <div>
                      <div className="admin-detail-key">PORTFOLIO / LINKEDIN</div>
                      <div className="admin-detail-val">
                        {payload.portfolioUrl ? (
                          <a
                            href={payload.portfolioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          >
                            {payload.portfolioUrl} <ExternalLink size={12} />
                          </a>
                        ) : (
                          '—'
                        )}
                      </div>
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <div className="admin-detail-key">COVER NOTE</div>
                      <div className="admin-detail-val" style={{ whiteSpace: 'pre-wrap' }}>
                        {payload.coverNote || '—'}
                      </div>
                    </div>
                  </div>

                  {activeSub.cvFilePath && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        border: '1px solid var(--border-strong)',
                        borderRadius: '4px',
                        background: '#fcfcfb',
                      }}
                    >
                      <span>CV: {activeSub.cvFileName}</span>
                      <a
                        href={`/api/admin/submissions/${activeSub.id}/cv`}
                        className="admin-btn-secondary"
                        style={{ textDecoration: 'none' }}
                      >
                        <Download size={13} /> Download CV
                      </a>
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '12px' }}>
                    <div className="admin-field">
                      <label htmlFor="career-sub-status" className="admin-label">
                        TRIAGE STATUS
                      </label>
                      <select
                        id="career-sub-status"
                        value={editSubStatus}
                        disabled={!canEdit}
                        onChange={(e) => setEditSubStatus(e.target.value)}
                        className="admin-select"
                      >
                        {['NEW', 'IN_REVIEW', 'CONTACTED', 'ARCHIVED'].map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="admin-field">
                      <label htmlFor="career-sub-notes" className="admin-label">
                        INTERNAL REVIEW NOTES
                      </label>
                      <input
                        id="career-sub-notes"
                        value={editSubNotes}
                        disabled={!canEdit}
                        onChange={(e) => setEditSubNotes(e.target.value)}
                        placeholder="Interview notes or recruiter feedback..."
                        className="admin-input"
                      />
                    </div>
                  </div>

                  {canEdit && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="admin-btn-primary"
                        disabled={savingSub}
                        onClick={() => void handleSaveSubTriage()}
                      >
                        <Check size={14} /> {savingSub ? 'SAVING...' : 'Save Review Decision'}
                      </button>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="admin-filter-pills">
                  <button
                    type="button"
                    className={`admin-filter-pill ${!showAllSubs ? 'active' : ''}`}
                    onClick={() => setShowAllSubs(false)}
                  >
                    Matched to {subsRole.displayName} ({matchedSubs.length})
                  </button>
                  <button
                    type="button"
                    className={`admin-filter-pill ${showAllSubs ? 'active' : ''}`}
                    onClick={() => setShowAllSubs(true)}
                  >
                    All Career Applications ({careerSubs.length})
                  </button>
                </div>

                {loadingSubs ? (
                  <p style={{ color: 'var(--text-muted)' }}>Loading candidate submissions...</p>
                ) : visibleSubs.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>
                    No applications found for this role yet.
                  </p>
                ) : (
                  <div className="admin-table-wrapper">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Ref</th>
                          <th>Candidate</th>
                          <th>Applied Position</th>
                          <th>CV</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleSubs.map((sub) => {
                          const payload = parseSubPayload(sub.payloadJson);
                          return (
                            <tr key={sub.id}>
                              <th scope="row">{sub.referenceCode}</th>
                              <td data-label="Candidate">
                                <div style={{ fontWeight: 600 }}>
                                  {sub.fullName || payload.fullName || 'Applicant'}
                                </div>
                                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                                  {sub.email || payload.email || '—'}
                                </div>
                              </td>
                              <td data-label="Position">
                                {payload.position || sub.summary || '—'}
                              </td>
                              <td data-label="CV">
                                {sub.cvFilePath ? (
                                  <a
                                    href={`/api/admin/submissions/${sub.id}/cv`}
                                    className="admin-inline-link"
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                  >
                                    <Download size={12} /> Download
                                  </a>
                                ) : (
                                  '—'
                                )}
                              </td>
                              <td data-label="Status">
                                <span className="admin-badge badge-slate">{sub.status}</span>
                              </td>
                              <td data-label="Actions">
                                <button
                                  type="button"
                                  className="admin-btn-secondary"
                                  style={{ padding: '5px 10px' }}
                                  onClick={() => {
                                    setActiveSub(sub);
                                    setEditSubStatus(sub.status);
                                    setEditSubNotes(sub.internalNotes || '');
                                  }}
                                >
                                  <Eye size={13} /> View
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })()}
      </AdminDialog>

      <AdminDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editingId ? 'EDIT CAREER ROLE' : 'CREATE CAREER ROLE'}
        footer={
          <>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" form="career-form" className="admin-btn-primary" disabled={saving}>
              <Check size={14} /> {saving ? 'SAVING...' : 'Save Role'}
            </button>
          </>
        }
      >
        <form id="career-form" onSubmit={handleSave} className="admin-form">
          {error && <div className="admin-alert admin-alert-error">{error}</div>}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="role-display" className="admin-label">
                DISPLAY NAME
              </label>
              <input
                id="role-display"
                required
                placeholder="Operational Audit"
                value={displayName}
                onChange={(e) => {
                  setDisplayName(e.target.value);
                  if (!editingId) setTitle(e.target.value.toUpperCase());
                }}
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="role-title" className="admin-label">
                UPPERCASE LABEL
              </label>
              <input
                id="role-title"
                required
                placeholder="OPERATIONAL AUDIT"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="admin-input"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr 90px', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="role-team" className="admin-label">
                TEAM
              </label>
              <input
                id="role-team"
                required
                value={team}
                onChange={(e) => setTeam(e.target.value)}
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="role-loc" className="admin-label">
                LOCATION / TYPE
              </label>
              <input
                id="role-loc"
                required
                value={locationType}
                onChange={(e) => setLocationType(e.target.value)}
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="role-order" className="admin-label">
                ORDER
              </label>
              <input
                id="role-order"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                className="admin-input"
              />
            </div>
          </div>

          <div className="admin-field">
            <label htmlFor="role-summary" className="admin-label">
              SCOPE SUMMARY
            </label>
            <RichTextEditor
              id="role-summary"
              label="Role Scope Summary"
              value={summary}
              onChange={setSummary}
              placeholder="Outline role responsibilities, expectations, and mission..."
              minHeight="130px"
            />
          </div>

          <div className="admin-field">
            <label htmlFor="role-deliv" className="admin-label">
              KEY DELIVERABLES (ONE PER LINE)
            </label>
            <textarea
              id="role-deliv"
              required
              rows={4}
              value={deliverablesText}
              onChange={(e) => setDeliverablesText(e.target.value)}
              className="admin-textarea"
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            <span className="admin-label">Accepting Applications (Visible on Careers Page)</span>
          </label>
        </form>
      </AdminDialog>
    </div>
  );
}

