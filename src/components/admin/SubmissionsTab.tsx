'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Download, Search, Eye, Trash2, Check, FileText } from 'lucide-react';
import AdminDialog from './AdminDialog';
import ConfirmDialog from './ConfirmDialog';
import TablePagination from './TablePagination';
import TimelineFilterPopover from './TimelineFilterPopover';
import { useAdminToast } from './AdminToastProvider';
import { trackAdminView } from '@/lib/audit-client';
import { truncateText } from '@/lib/sanitize-html';

export interface SubmissionRecord {
  id: string;
  referenceCode: string;
  type: string;
  status: string;
  fullName: string | null;
  email: string | null;
  companyName: string | null;
  sourcePage: string;
  summary: string | null;
  payloadJson: string;
  cvFileName: string | null;
  cvFilePath: string | null;
  internalNotes: string | null;
  reviewedBy: string | null;
  createdAt: string;
}

const CHANNEL_FILTERS = [
  { key: 'ALL', label: 'All Channels' },
  { key: 'PARTNERSHIP', label: 'Partnerships' },
  { key: 'CAREER', label: 'Careers' },
  { key: 'WHITE_LABEL', label: 'White-Label' },
  { key: 'BOOKING', label: 'Bookings' },
  { key: 'CONNECT', label: 'Connect Modal' },
  { key: 'CONTACT', label: 'About Contact' },
  { key: 'NEWSLETTER', label: 'Newsletter' },
];

const STATUS_OPTIONS = ['NEW', 'IN_REVIEW', 'CONTACTED', 'ARCHIVED'];

export default function SubmissionsTab({
  onChanged,
  userRole,
}: {
  onChanged: () => void;
  userRole: string;
}) {
  const canEdit = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN' || userRole === 'EDITOR';
  const canDelete = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN';
  const toast = useAdminToast();
  const [items, setItems] = useState<SubmissionRecord[]>([]);
  const [typeCounts, setTypeCounts] = useState<Record<string, number>>({ ALL: 0 });
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState<SubmissionRecord | null>(null);
  const [editStatus, setEditStatus] = useState('NEW');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<SubmissionRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const applyTimelinePreset = (days: number | null) => {
    setPage(1);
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

  const fetchSubmissions = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (typeFilter !== 'ALL') params.set('type', typeFilter);
    if (statusFilter !== 'ALL') params.set('status', statusFilter);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (dateFrom) params.set('from', dateFrom);
    if (dateTo) params.set('to', dateTo);
    params.set('page', String(page));
    params.set('pageSize', String(pageSize));

    try {
      const res = await fetch(`/api/admin/submissions?${params.toString()}`);
      const data = await res.json();
      setItems(data.items || []);
      setTotalCount(data.totalCount ?? (data.items ? data.items.length : 0));
      setTypeCounts(data.typeCounts || { ALL: 0 });
    } finally {
      setLoading(false);
    }
  }, [typeFilter, statusFilter, searchQuery, dateFrom, dateTo, page, pageSize]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const openDetail = (item: SubmissionRecord) => {
    setSelected(item);
    setEditStatus(item.status);
    setEditNotes(item.internalNotes || '');
    void trackAdminView({
      kind: 'RECORD_VIEWED',
      pageKey: 'submissions',
      subSection: 'Inbound Submission',
      resourceTitle: `${item.referenceCode} (${item.type})`,
    });
  };

  const handleSaveDetail = async () => {
    if (!selected) return;
    const refCode = selected.referenceCode;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/submissions/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: editStatus, internalNotes: editNotes }),
      });
      if (res.ok) {
        setSelected(null);
        toast.success(`Updated triage record ${refCode} (${editStatus}).`);
        await fetchSubmissions();
        onChanged();
      } else {
        const data = await res.json().catch(() => ({}));
        setSelected(null);
        toast.error(data.error || 'Could not update lead triage.');
      }
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const refCode = deleteTarget.referenceCode;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/submissions/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        if (selected?.id === deleteTarget.id) setSelected(null);
        setDeleteTarget(null);
        toast.success(`Submission ${refCode} moved to trash.`);
        await fetchSubmissions();
        onChanged();
      } else {
        setDeleteTarget(null);
        toast.error('Could not delete submission.');
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = async () => {
    const params = new URLSearchParams();
    if (typeFilter !== 'ALL') params.set('type', typeFilter);
    if (statusFilter !== 'ALL') params.set('status', statusFilter);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (dateFrom) params.set('from', dateFrom);
    if (dateTo) params.set('to', dateTo);
    params.set('page', '1');
    params.set('pageSize', '500');

    let exportRows: SubmissionRecord[] = items;
    try {
      const res = await fetch(`/api/admin/submissions?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items)) exportRows = data.items;
      }
    } catch {
      // Fall back to visible page items if request fails
    }

    const header = [
      'Reference',
      'Type',
      'Status',
      'Name',
      'Company',
      'Email',
      'SourcePage',
      'Summary',
      'CreatedAt',
    ];
    const escapeCell = (val: string | null) =>
      `"${(val || '').replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;

    const rows = exportRows.map((r) =>
      [
        r.referenceCode,
        r.type,
        r.status,
        r.fullName,
        r.companyName,
        r.email,
        r.sourcePage,
        r.summary,
        r.createdAt,
      ]
        .map(escapeCell)
        .join(',')
    );

    const blob = new Blob([[header.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `phoennix-submissions-${typeFilter.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${exportRows.length} submission record(s) to CSV.`);
  };

  const parsePayload = (raw: string): Record<string, unknown> => {
    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return {};
    }
  };

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">INBOUND LEAD &amp; APPLICATION TRIAGE</h2>
        <button type="button" className="admin-btn-secondary" onClick={() => void handleExportCsv()}>
          <Download size={14} /> Export CSV ({totalCount})
        </button>
      </div>

      {/* Filter Pills */}
      <div className="admin-filter-pills" role="tablist" aria-label="Filter by source channel">
        {CHANNEL_FILTERS.map((ch) => (
          <button
            key={ch.key}
            type="button"
            role="tab"
            aria-selected={typeFilter === ch.key}
            className={`admin-filter-pill ${typeFilter === ch.key ? 'active' : ''}`}
            onClick={() => {
              setTypeFilter(ch.key);
              setPage(1);
            }}
          >
            {ch.label} ({typeCounts[ch.key] ?? 0})
          </button>
        ))}
      </div>

      {/* Search, Status & Timeline Range Toolbar */}
      <div className="admin-toolbar">
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: '340px' }}>
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: '11px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, company, email, role, or ref..."
            className="admin-input"
            style={{ paddingLeft: '34px', height: '35px', width: '550px' }}
          />
        </div>

        <div className="admin-toolbar-actions">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="admin-select"
            style={{ width: 'auto', minWidth: '150px', textAlign: 'center',padding: '5px', height: '35px' }}
            aria-label="Filter by triage status"
          >
            <option value="ALL">All Statuses</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <TimelineFilterPopover
            idPrefix="sub"
            dateFrom={dateFrom}
            dateTo={dateTo}
            onChangeDateFrom={(val) => {
              setDateFrom(val);
              setPage(1);
            }}
            onChangeDateTo={(val) => {
              setDateTo(val);
              setPage(1);
            }}
            onApplyPreset={applyTimelinePreset}
          />
        </div>
      </div>

      {/* Responsive Table */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="submissions-table-caption"
        className="admin-table-wrapper"
      >
        <table className="admin-table">
          <caption
            id="submissions-table-caption"
            style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden' }}
          >
            Inbound submissions across all PhoennixAI website channels
          </caption>
          <thead>
            <tr>
              <th>Reference</th>
              <th>Channel</th>
              <th>Contact / Org</th>
              <th>Summary</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  Loading submissions...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  No submissions match the selected filters.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <th scope="row">{item.referenceCode}</th>
                  <td data-label="Channel">
                    <span className="admin-badge badge-olive">{item.type}</span>
                  </td>
                  <td data-label="Contact / Org">
                    <div
                      style={{ fontWeight: 600 }}
                      title={item.companyName || item.fullName || 'Guest'}
                    >
                      {truncateText(item.companyName || item.fullName || 'Guest', 38)}
                    </div>
                    {item.email && (
                      <div
                        title={item.email}
                        style={{
                          fontFamily: "'Fira Code', var(--font-mono)",
                          fontSize: '0.73rem',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {truncateText(item.email, 38)}
                      </div>
                    )}
                  </td>
                  <td data-label="Summary" style={{ maxWidth: '300px' }} title={item.summary || undefined}>
                    {item.summary ? truncateText(item.summary, 75) : '—'}
                    {item.cvFileName && (
                      <div
                        style={{
                          marginTop: '4px',
                          fontFamily: "'Fira Code', var(--font-mono)",
                          fontSize: '0.7rem',
                          color: 'var(--dark-slate)',
                        }}
                      >
                        <FileText size={11} style={{ marginRight: '4px' }} />
                        CV: {item.cvFileName}
                      </div>
                    )}
                  </td>
                  <td data-label="Status">
                    <span
                      className={`admin-badge ${
                        item.status === 'NEW'
                          ? 'badge-slate'
                          : item.status === 'CONTACTED'
                          ? 'badge-success'
                          : 'badge-neutral'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td
                    data-label="Date"
                    style={{
                      fontFamily: "'Fira Code', var(--font-mono)",
                      fontSize: '0.74rem',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {new Date(item.createdAt).toLocaleDateString()}
                  </td>
                  <td data-label="Actions">
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        style={{ padding: '6px 10px' }}
                        onClick={() => openDetail(item)}
                      >
                        <Eye size={13} /> Inspect
                      </button>
                      {canDelete && (
                        <button
                          type="button"
                          className="admin-btn-danger"
                          style={{ padding: '6px 9px' }}
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete ${item.referenceCode}`}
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
        totalCount={totalCount}
        onPageChange={setPage}
        onPageSizeChange={(next) => {
          setPageSize(next);
          setPage(1);
        }}
        itemLabel="submissions"
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="CONFIRM SOFT DELETE"
        message={
          deleteTarget ? (
            <>
              Move submission <strong>{deleteTarget.referenceCode}</strong> (
              {deleteTarget.companyName || deleteTarget.fullName || deleteTarget.email || 'Guest'})
              to the deleted records archive? Only a <strong>SUPER_ADMIN</strong> can restore it.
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

      {/* Submission Inspection & Triage Dialog */}
      <AdminDialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `SUBMISSION ${selected.referenceCode}` : 'SUBMISSION DETAIL'}
        footer={
          selected && (
            <>
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => setSelected(null)}
              >
                {canEdit ? 'Cancel' : 'Close'}
              </button>
              {canEdit && (
                <button
                  type="button"
                  className="admin-btn-primary"
                  disabled={saving}
                  onClick={handleSaveDetail}
                >
                  <Check size={14} /> {saving ? 'SAVING...' : 'Save Triage'}
                </button>
              )}
            </>
          )
        }
      >
        {selected && (
          <>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span className="admin-badge badge-olive">{selected.type}</span>
              <span className="admin-badge badge-neutral">SOURCE: {selected.sourcePage}</span>
              <span className="admin-badge badge-neutral">
                {new Date(selected.createdAt).toLocaleString()}
              </span>
            </div>

            <div className="admin-detail-grid">
              {Object.entries(parsePayload(selected.payloadJson))
                .filter(([k]) => k !== 'type' && k !== 'sourcePage')
                .map(([key, val]) => {
                  const formatted =
                    val && typeof val === 'object'
                      ? (() => {
                          const rec = val as Record<string, unknown>;
                          if ('provider' in rec && 'status' in rec) {
                            return `${rec.provider} · ${rec.status}${rec.message ? ` (${rec.message})` : ''}`;
                          }
                          return JSON.stringify(val);
                        })()
                      : String(val ?? '—');
                  return (
                    <div
                      key={key}
                      style={formatted.length > 70 ? { gridColumn: '1 / -1' } : undefined}
                    >
                      <div className="admin-detail-key">{key}</div>
                      <div className="admin-detail-val">{formatted}</div>
                    </div>
                  );
                })}
            </div>

            {selected.cvFilePath && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  border: '1px solid var(--border-strong)',
                  borderRadius: '4px',
                  background: '#fcfcfb',
                }}
              >
                <div>
                  <div className="admin-label">UPLOADED CV / RESUME</div>
                  <div style={{ fontSize: '0.92rem' }}>{selected.cvFileName}</div>
                </div>
                <a
                  href={`/api/admin/submissions/${selected.id}/cv`}
                  className="admin-btn-secondary"
                  style={{ textDecoration: 'none' }}
                >
                  <Download size={14} /> Download CV
                </a>
              </div>
            )}

            <div className="admin-field">
              <label htmlFor="triage-status" className="admin-label">
                TRIAGE STATUS
              </label>
              <select
                id="triage-status"
                value={editStatus}
                disabled={!canEdit}
                onChange={(e) => setEditStatus(e.target.value)}
                className="admin-select"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-field">
              <label htmlFor="triage-notes" className="admin-label">
                INTERNAL TEAM NOTES
              </label>
              <textarea
                id="triage-notes"
                rows={3}
                value={editNotes}
                disabled={!canEdit}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Record scoping feedback, call outcomes, or handoff notes..."
                className="admin-textarea"
              />
            </div>
          </>
        )}
      </AdminDialog>
    </div>
  );
}

