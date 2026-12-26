'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Scale,
  ShieldCheck,
  Check,
  Eye,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import AdminDialog from './AdminDialog';
import RichTextEditor from './RichTextEditor';
import SafeRichContent from '@/components/SafeRichContent';
import { useAdminToast } from './AdminToastProvider';
import {
  DEFAULT_LEGAL_DOCUMENTS,
  LEGAL_ROUTE_MAP,
  type LegalSlug,
} from '@/data/legalDocuments';
import { trackAdminView } from '@/lib/audit-client';

interface LegalDocumentRow {
  id: string;
  slug: LegalSlug;
  title: string;
  eyebrow: string;
  summary: string;
  effectiveDate: string;
  version: string;
  contentHtml: string;
  isPublished: boolean;
  updatedBy: string | null;
  updatedAt: string;
}

export default function LegalPagesTab({
  onChanged,
  userRole,
}: {
  onChanged: () => void;
  userRole: string;
}) {
  const canEdit = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN' || userRole === 'EDITOR';
  const toast = useAdminToast();
  const [docs, setDocs] = useState<LegalDocumentRow[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<LegalSlug>('terms-and-conditions');
  const selectedSlugRef = useRef<LegalSlug>(selectedSlug);
  useEffect(() => {
    selectedSlugRef.current = selectedSlug;
  }, [selectedSlug]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Editable form state
  const [title, setTitle] = useState('');
  const [eyebrow, setEyebrow] = useState('');
  const [effectiveDate, setEffectiveDate] = useState('');
  const [version, setVersion] = useState('');
  const [summary, setSummary] = useState('');
  const [contentHtml, setContentHtml] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  const hydrateForm = useCallback((doc: LegalDocumentRow) => {
    setTitle(doc.title);
    setEyebrow(doc.eyebrow);
    setEffectiveDate(doc.effectiveDate);
    setVersion(doc.version);
    setSummary(doc.summary);
    setContentHtml(doc.contentHtml);
    setIsPublished(doc.isPublished);
  }, []);

  const loadDocs = useCallback(
    async (preferredSlug?: LegalSlug) => {
      setLoading(true);
      try {
        const res = await fetch('/api/admin/legal');
        if (res.ok) {
          const data = await res.json();
          const items: LegalDocumentRow[] = data.items || [];
          setDocs(items);
          const targetSlug = preferredSlug ?? selectedSlugRef.current;
          const active = items.find((d) => d.slug === targetSlug) || items[0];
          if (active) {
            selectedSlugRef.current = active.slug;
            setSelectedSlug(active.slug);
            hydrateForm(active);
          }
        }
      } finally {
        setLoading(false);
      }
    },
    [hydrateForm]
  );

  useEffect(() => {
    void loadDocs();
  }, [loadDocs]);

  const handleSelectDoc = (doc: LegalDocumentRow) => {
    setSelectedSlug(doc.slug);
    hydrateForm(doc);
    void trackAdminView({
      kind: 'RECORD_VIEWED',
      pageKey: 'legal',
      subSection: 'Legal Policy',
      resourceTitle: doc.title,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/legal/${selectedSlug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          eyebrow,
          summary,
          effectiveDate,
          version,
          contentHtml,
          isPublished,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Could not save policy document.');
        return;
      }
      toast.success(
        data.item.isPublished
          ? `${data.item.title} (${data.item.version}) published live at ${LEGAL_ROUTE_MAP[selectedSlug]}.`
          : `${data.item.title} (${data.item.version}) saved as draft and hidden from public site.`
      );
      await loadDocs(selectedSlug);
      onChanged();
    } catch {
      toast.error('Network error while saving policy document.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefault = () => {
    const def = DEFAULT_LEGAL_DOCUMENTS.find((d) => d.slug === selectedSlug);
    if (!def) return;
    setTitle(def.title);
    setEyebrow(def.eyebrow);
    setEffectiveDate(def.effectiveDate);
    setVersion(def.version);
    setSummary(def.summary);
    setContentHtml(def.contentHtml);
    setIsPublished(def.isPublished);
    toast.info(`Loaded default template for ${def.title}. Click Save ${def.title} to publish.`);
  };

  if (loading) {
    return (
      <div className="admin-card">
        <p style={{ color: 'var(--admin-text-muted)' }}>
          Loading Terms, Privacy, Cookie Policy, and Product Security pages...
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top 4-Policy Selector Grid */}
      <section className="admin-card" aria-labelledby="legal-docs-heading">
        <div className="admin-card-header">
          <h2 id="legal-docs-heading" className="admin-card-title">
            LEGAL &amp; PRODUCT SECURITY PAGES
          </h2>
          <span className="admin-badge badge-olive">4 PUBLIC ROUTES</span>
        </div>

        <div className="admin-legal-grid">
          {docs.map((doc) => {
            const isSelected = doc.slug === selectedSlug;
            const liveHref = LEGAL_ROUTE_MAP[doc.slug] || '/terms-and-conditions';
            return (
              <div
                key={doc.slug}
                className={`admin-legal-card ${isSelected ? 'active' : ''}`}
                onClick={() => handleSelectDoc(doc)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectDoc(doc);
                  }
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <span
                    className={`admin-badge ${doc.isPublished ? 'badge-success' : 'badge-neutral'}`}
                  >
                    {doc.isPublished ? 'PUBLISHED' : 'DRAFT · HIDDEN'}
                  </span>
                  <span className="admin-badge badge-neutral">{doc.version}</span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontFamily: 'var(--font-agdasima)',
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    color: 'var(--admin-text)',
                    textTransform: 'uppercase',
                  }}
                >
                  {doc.slug === 'product-security' ? (
                    <ShieldCheck size={16} />
                  ) : (
                    <Scale size={16} />
                  )}
                  <span>{doc.title}</span>
                </div>

                <div
                  style={{
                    fontFamily: "'Fira Code', var(--font-mono)",
                    fontSize: '0.68rem',
                    color: 'var(--admin-text-muted)',
                  }}
                >
                  {liveHref} &bull; {doc.effectiveDate}
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '4px',
                  }}
                >
                  <span className="admin-inline-link">
                    {isSelected ? 'Editing Now' : 'Select to Edit'}
                  </span>
                  {doc.isPublished ? (
                    <Link
                      href={liveHref}
                      target="_blank"
                      onClick={(e) => e.stopPropagation()}
                      className="admin-inline-link"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      View Live <ExternalLink size={11} />
                    </Link>
                  ) : (
                    <span
                      style={{
                        fontFamily: "'Fira Code', var(--font-mono)",
                        fontSize: '0.68rem',
                        color: 'var(--admin-text-muted)',
                      }}
                    >
                      Unpublished (404)
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Active Policy Editor */}
      <section className="admin-card" aria-labelledby="legal-editor-heading">
        <div className="admin-card-header">
          <div>
            <h2 id="legal-editor-heading" className="admin-card-title">
              EDIT: {title || selectedSlug}
            </h2>
            <div
              style={{
                fontFamily: "'Fira Code', var(--font-mono)",
                fontSize: '0.72rem',
                color: 'var(--admin-text-muted)',
                marginTop: '4px',
              }}
            >
              Public URL: {LEGAL_ROUTE_MAP[selectedSlug]}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => {
                setPreviewOpen(true);
                void trackAdminView({
                  kind: 'RECORD_VIEWED',
                  pageKey: 'legal',
                  subSection: 'Policy Preview',
                  resourceTitle: title,
                });
              }}
            >
              <Eye size={14} /> Preview Page
            </button>
            {canEdit && (
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={handleResetDefault}
              >
                <RotateCcw size={13} /> Restore Default Copy
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleSave} className="admin-form">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div className="admin-field">
              <label htmlFor="legal-title" className="admin-label">
                PAGE TITLE
              </label>
              <input
                id="legal-title"
                required
                disabled={!canEdit}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="legal-eyebrow" className="admin-label">
                EYEBROW BADGE
              </label>
              <input
                id="legal-eyebrow"
                required
                disabled={!canEdit}
                value={eyebrow}
                onChange={(e) => setEyebrow(e.target.value)}
                className="admin-input"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
            <div className="admin-field">
              <label htmlFor="legal-effective" className="admin-label">
                EFFECTIVE DATE
              </label>
              <input
                id="legal-effective"
                required
                disabled={!canEdit}
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="legal-version" className="admin-label">
                VERSION TAG
              </label>
              <input
                id="legal-version"
                required
                disabled={!canEdit}
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="admin-input"
              />
            </div>

            <div className="admin-field" style={{ justifyContent: 'flex-end' }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 12px',
                  border: '1px solid var(--admin-border-strong)',
                  borderRadius: '4px',
                  background: 'var(--admin-surface-subtle)',
                  cursor: canEdit ? 'pointer' : 'default',
                  fontFamily: "'Fira Code', var(--font-mono)",
                  fontSize: '0.74rem',
                  fontWeight: 600,
                }}
              >
                <input
                  type="checkbox"
                  disabled={!canEdit}
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                />
                <span>{isPublished ? 'PUBLISH LIVE' : 'DRAFT (HIDDEN FROM SITE)'}</span>
              </label>
            </div>
          </div>

          <div className="admin-field">
            <label htmlFor="legal-summary" className="admin-label">
              EXECUTIVE SUMMARY
            </label>
            <textarea
              id="legal-summary"
              rows={2}
              required
              disabled={!canEdit}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="admin-textarea"
            />
          </div>

          <div className="admin-field">
            <label htmlFor="legal-body-editor" className="admin-label">
              POLICY DOCUMENT BODY (RICH TEXT / PASTED HTML)
            </label>
            <RichTextEditor
              key={selectedSlug}
              id="legal-body-editor"
              value={contentHtml}
              onChange={setContentHtml}
              disabled={!canEdit}
              minHeight="280px"
              mode="html"
              placeholder="Write sections, bullet points, or paste structured policy HTML..."
            />
          </div>

          {canEdit && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '6px' }}>
              <button type="submit" disabled={saving} className="admin-btn-primary">
                <Check size={15} />
                {saving ? 'SAVING POLICY...' : `Save ${title || 'Document'}`}
              </button>
            </div>
          )}
        </form>
      </section>

      {/* Preview Dialog */}
      <AdminDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={`PREVIEW: ${title.toUpperCase()}`}
        maxWidth="780px"
        footer={
          <button
            type="button"
            className="admin-btn-primary"
            onClick={() => setPreviewOpen(false)}
          >
            Close Preview
          </button>
        }
      >
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <span className="admin-badge badge-olive">{eyebrow}</span>
          <span className="admin-badge badge-neutral">Effective: {effectiveDate}</span>
          <span className="admin-badge badge-slate">{version}</span>
        </div>
        <p style={{ color: 'var(--admin-text-muted)', fontSize: '0.94rem', margin: 0 }}>
          {summary}
        </p>
        <div
          style={{
            padding: '20px',
            background: 'var(--admin-surface-subtle)',
            border: '1px solid var(--admin-border)',
            borderRadius: '4px',
          }}
        >
          <SafeRichContent html={contentHtml} mode="html" className="legal-prose" />
        </div>
      </AdminDialog>
    </div>
  );
}

