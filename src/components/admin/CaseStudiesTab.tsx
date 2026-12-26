'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Check, Eye } from 'lucide-react';
import AdminDialog from './AdminDialog';
import ConfirmDialog from './ConfirmDialog';
import RichTextEditor from './RichTextEditor';
import TablePagination from './TablePagination';
import SafeRichContent from '@/components/SafeRichContent';
import { useAdminToast } from './AdminToastProvider';
import { stripHtmlToText, truncateText } from '@/lib/sanitize-html';
import { trackAdminView } from '@/lib/audit-client';

interface CaseStudyRow {
  id: string;
  slug: string;
  clientName: string;
  metricHighlight: string;
  infrastructureType: string;
  headline: string;
  dateLabel: string;
  summary: string;
  techStackJson: string;
  bottleneck: string;
  architecture: string;
  financialImpact: string;
  isPublished: boolean;
  sortOrder: number;
}

export default function CaseStudiesTab({
  onChanged,
  userRole,
}: {
  onChanged: () => void;
  userRole: string;
}) {
  const canEdit = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN' || userRole === 'EDITOR';
  const canDelete = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN';
  const toast = useAdminToast();
  const [items, setItems] = useState<CaseStudyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingStudy, setViewingStudy] = useState<CaseStudyRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CaseStudyRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [clientName, setClientName] = useState('');
  const [slug, setSlug] = useState('');
  const [metricHighlight, setMetricHighlight] = useState('');
  const [infrastructureType, setInfrastructureType] = useState('PRODUCTION READY PIPELINE');
  const [headline, setHeadline] = useState('');
  const [dateLabel, setDateLabel] = useState('14 Aug 2026');
  const [summary, setSummary] = useState('');
  const [techStackText, setTechStackText] = useState('#NextJS, #OpenAI');
  const [bottleneck, setBottleneck] = useState('');
  const [architecture, setArchitecture] = useState('');
  const [financialImpact, setFinancialImpact] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadStudies = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/case-studies');
      const data = await res.json();
      setItems(data.items || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudies();
  }, [loadStudies]);

  const openCreate = () => {
    setEditingId(null);
    setClientName('');
    setSlug('');
    setMetricHighlight('');
    setInfrastructureType('PRODUCTION READY PIPELINE');
    setHeadline('');
    setDateLabel('19 Nov 2026');
    setSummary('');
    setTechStackText('#NextJS, #TypeScript');
    setBottleneck('');
    setArchitecture('');
    setFinancialImpact('');
    setIsPublished(true);
    setSortOrder(items.length + 1);
    setError('');
    setDialogOpen(true);
  };

  const openEdit = (cs: CaseStudyRow) => {
    setEditingId(cs.id);
    setClientName(cs.clientName);
    setSlug(cs.slug);
    setMetricHighlight(cs.metricHighlight);
    setInfrastructureType(cs.infrastructureType);
    setHeadline(cs.headline);
    setDateLabel(cs.dateLabel);
    setSummary(cs.summary);
    try {
      const arr = JSON.parse(cs.techStackJson);
      setTechStackText(Array.isArray(arr) ? arr.join(', ') : '');
    } catch {
      setTechStackText('');
    }
    setBottleneck(cs.bottleneck);
    setArchitecture(cs.architecture);
    setFinancialImpact(cs.financialImpact);
    setIsPublished(cs.isPublished);
    setSortOrder(cs.sortOrder);
    setError('');
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (
      stripHtmlToText(bottleneck).length < 10 ||
      stripHtmlToText(architecture).length < 10 ||
      stripHtmlToText(financialImpact).length < 10
    ) {
      setError('Bottleneck, Architecture, and Financial Impact must each contain at least 10 characters.');
      return;
    }

    setSaving(true);

    const techStack = techStackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await fetch(
        editingId ? `/api/admin/case-studies/${editingId}` : '/api/admin/case-studies',
        {
          method: editingId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientName,
            slug,
            metricHighlight,
            infrastructureType,
            headline,
            dateLabel,
            summary,
            techStack,
            bottleneck,
            architecture,
            financialImpact,
            isPublished,
            sortOrder,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save case study.');
        return;
      }
      setDialogOpen(false);
      toast.success(
        editingId
          ? `Updated case study "${data.item?.clientName || clientName}".`
          : `Created case study "${data.item?.clientName || clientName}".`
      );
      await loadStudies();
      onChanged();
    } catch {
      setError('Network error saving case study.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const deletedName = deleteTarget.clientName;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/case-studies/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        setDeleteTarget(null);
        toast.success(`Case study "${deletedName}" moved to trash.`);
        await loadStudies();
        onChanged();
      } else {
        setDeleteTarget(null);
        toast.error('Could not delete case study.');
      }
    } finally {
      setDeleting(false);
    }
  };

  const pagedItems = items.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">CLIENT CASE STUDIES (SOLUTIONS HUB)</h2>
        {canEdit && (
          <button type="button" className="admin-btn-primary" onClick={openCreate}>
            <Plus size={15} /> New Case Study
          </button>
        )}
      </div>

      <div tabIndex={0} role="region" aria-label="Case studies table" className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Metric</th>
              <th>Client</th>
              <th>Headline &amp; Summary</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  Loading case studies...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  No case studies found.
                </td>
              </tr>
            ) : (
              pagedItems.map((cs) => (
                <tr key={cs.id}>
                  <th scope="row">
                    <span className="admin-badge badge-olive">{cs.metricHighlight}</span>
                  </th>
                  <td data-label="Client">
                    <div style={{ fontWeight: 600 }} title={cs.clientName}>
                      {truncateText(cs.clientName, 36)}
                    </div>
                    <div
                      style={{
                        fontFamily: "'Fira Code', var(--font-mono)",
                        fontSize: '0.7rem',
                        color: 'var(--text-muted)',
                      }}
                    >
                      /{truncateText(cs.slug, 32)}
                    </div>
                  </td>
                  <td data-label="Summary" style={{ maxWidth: '340px' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }} title={cs.headline}>
                      {truncateText(cs.headline, 60)}
                    </div>
                    <div
                      style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}
                      title={cs.summary}
                    >
                      {truncateText(cs.summary, 85)}
                    </div>
                  </td>
                  <td data-label="Status">
                    <span className={`admin-badge ${cs.isPublished ? 'badge-success' : 'badge-neutral'}`}>
                      {cs.isPublished ? 'LIVE' : 'HIDDEN'}
                    </span>
                  </td>
                  <td data-label="Actions">
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        style={{ padding: '6px 10px' }}
                        onClick={() => {
                          setViewingStudy(cs);
                          void trackAdminView({
                            kind: 'RECORD_VIEWED',
                            pageKey: 'case-studies',
                            subSection: 'Case Study',
                            resourceTitle: cs.clientName,
                          });
                        }}
                      >
                        <Eye size={13} /> View
                      </button>
                      {canEdit && (
                        <button
                          type="button"
                          className="admin-btn-secondary"
                          style={{ padding: '6px 10px' }}
                          onClick={() => openEdit(cs)}
                        >
                          <Pencil size={13} /> Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          className="admin-btn-danger"
                          style={{ padding: '6px 9px' }}
                          onClick={() => setDeleteTarget(cs)}
                          aria-label={`Delete ${cs.clientName}`}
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
        itemLabel="case studies"
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="CONFIRM CASE STUDY SOFT DELETE"
        message={
          deleteTarget ? (
            <>
              Move case study for <strong>{deleteTarget.clientName}</strong> (
              {deleteTarget.metricHighlight}) to the deleted records archive? Only a{' '}
              <strong>SUPER_ADMIN</strong> can restore it.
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

      {/* View Case Study Modal */}
      <AdminDialog
        open={Boolean(viewingStudy)}
        onClose={() => setViewingStudy(null)}
        title={viewingStudy ? `${viewingStudy.clientName} · CASE STUDY` : 'VIEW CASE STUDY'}
        maxWidth="760px"
        footer={
          <>
            {viewingStudy && canEdit && (
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => {
                  const target = viewingStudy;
                  setViewingStudy(null);
                  openEdit(target);
                }}
              >
                <Pencil size={13} /> Edit Case Study
              </button>
            )}
            <button
              type="button"
              className="admin-btn-primary"
              onClick={() => setViewingStudy(null)}
            >
              Close
            </button>
          </>
        }
      >
        {viewingStudy && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span className="admin-badge badge-olive">{viewingStudy.metricHighlight}</span>
              <span className="admin-badge badge-neutral">{viewingStudy.infrastructureType}</span>
              <span className="admin-badge badge-neutral">{viewingStudy.dateLabel}</span>
            </div>

            <h3
              style={{
                fontFamily: 'var(--font-agdasima)',
                fontSize: '1.5rem',
                fontWeight: 700,
                margin: 0,
              }}
            >
              {viewingStudy.headline}
            </h3>

            <div
              style={{
                padding: '12px 14px',
                background: 'var(--bg-sand)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '4px',
              }}
            >
              <div className="admin-detail-key" style={{ marginBottom: '4px' }}>
                EXECUTIVE SUMMARY
              </div>
              <div style={{ fontSize: '0.94rem' }}>{viewingStudy.summary}</div>
            </div>

            <div>
              <div className="admin-detail-key" style={{ marginBottom: '6px' }}>
                TECH STACK
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {(() => {
                  try {
                    const arr = JSON.parse(viewingStudy.techStackJson);
                    return Array.isArray(arr)
                      ? arr.map((t: string) => (
                          <span key={t} className="admin-badge badge-slate">
                            {t}
                          </span>
                        ))
                      : null;
                  } catch {
                    return null;
                  }
                })()}
              </div>
            </div>

            <div>
              <h4
                style={{
                  fontFamily: 'var(--font-agdasima)',
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  marginBottom: '6px',
                }}
              >
                The Bottleneck
              </h4>
              <SafeRichContent html={viewingStudy.bottleneck} />
            </div>

            <div>
              <h4
                style={{
                  fontFamily: 'var(--font-agdasima)',
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  marginBottom: '6px',
                }}
              >
                The Architecture
              </h4>
              <SafeRichContent html={viewingStudy.architecture} />
            </div>

            <div>
              <h4
                style={{
                  fontFamily: 'var(--font-agdasima)',
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  marginBottom: '6px',
                }}
              >
                The Financial Impact
              </h4>
              <SafeRichContent html={viewingStudy.financialImpact} />
            </div>
          </div>
        )}
      </AdminDialog>

      <AdminDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editingId ? 'EDIT CASE STUDY' : 'CREATE CASE STUDY'}
        maxWidth="760px"
        footer={
          <>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="case-study-form"
              className="admin-btn-primary"
              disabled={saving}
            >
              <Check size={14} /> {saving ? 'SAVING...' : 'Save Case Study'}
            </button>
          </>
        }
      >
        <form id="case-study-form" onSubmit={handleSave} className="admin-form">
          {error && <div className="admin-alert admin-alert-error">{error}</div>}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="cs-client" className="admin-label">
                CLIENT NAME
              </label>
              <input
                id="cs-client"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="cs-metric" className="admin-label">
                METRIC HIGHLIGHT
              </label>
              <input
                id="cs-metric"
                required
                placeholder="40% Overhead Reduction"
                value={metricHighlight}
                onChange={(e) => setMetricHighlight(e.target.value)}
                className="admin-input"
              />
            </div>
          </div>

          <div className="admin-field">
            <label htmlFor="cs-headline" className="admin-label">
              PAGE HEADLINE
            </label>
            <input
              id="cs-headline"
              required
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="admin-input"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 100px', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="cs-slug" className="admin-label">
                URL SLUG
              </label>
              <input
                id="cs-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="auto-generated"
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="cs-date" className="admin-label">
                DATE LABEL
              </label>
              <input
                id="cs-date"
                required
                value={dateLabel}
                onChange={(e) => setDateLabel(e.target.value)}
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="cs-order" className="admin-label">
                ORDER
              </label>
              <input
                id="cs-order"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                className="admin-input"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="cs-infra" className="admin-label">
                INFRASTRUCTURE TAG
              </label>
              <input
                id="cs-infra"
                value={infrastructureType}
                onChange={(e) => setInfrastructureType(e.target.value)}
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="cs-stack" className="admin-label">
                TECH STACK (COMMA SEPARATED)
              </label>
              <input
                id="cs-stack"
                value={techStackText}
                onChange={(e) => setTechStackText(e.target.value)}
                className="admin-input"
              />
            </div>
          </div>

          <div className="admin-field">
            <label htmlFor="cs-summary" className="admin-label">
              EXECUTIVE SUMMARY
            </label>
            <textarea
              id="cs-summary"
              required
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="admin-textarea"
            />
          </div>

          <div className="admin-field">
            <label htmlFor="cs-bottleneck" className="admin-label">
              THE BOTTLENECK
            </label>
            <RichTextEditor
              id="cs-bottleneck"
              label="The Bottleneck"
              value={bottleneck}
              onChange={setBottleneck}
              placeholder="Describe the operational bottleneck..."
              minHeight="130px"
            />
          </div>

          <div className="admin-field">
            <label htmlFor="cs-architecture" className="admin-label">
              THE ARCHITECTURE
            </label>
            <RichTextEditor
              id="cs-architecture"
              label="The Architecture"
              value={architecture}
              onChange={setArchitecture}
              placeholder="Detail the deployed system architecture..."
              minHeight="130px"
            />
          </div>

          <div className="admin-field">
            <label htmlFor="cs-impact" className="admin-label">
              THE FINANCIAL IMPACT
            </label>
            <RichTextEditor
              id="cs-impact"
              label="The Financial Impact"
              value={financialImpact}
              onChange={setFinancialImpact}
              placeholder="Summarize ROI and measurable enterprise outcomes..."
              minHeight="130px"
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            <span className="admin-label">Published on Solutions Hub</span>
          </label>
        </form>
      </AdminDialog>
    </div>
  );
}

