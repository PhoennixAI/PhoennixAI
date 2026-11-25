'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Check } from 'lucide-react';
import AdminDialog from './AdminDialog';
import ConfirmDialog from './ConfirmDialog';
import TablePagination from './TablePagination';
import { useAdminToast } from './AdminToastProvider';
import { trackAdminView } from '@/lib/audit-client';

interface TemplateRow {
  id: string;
  slug: string;
  title: string;
  modalTitle: string;
  description: string;
  tagsJson: string;
  iconKey: 'monitor' | 'clock' | 'square';
  isPublished: boolean;
  sortOrder: number;
}

interface FaqRow {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
}

export default function CatalogFaqTab({
  onChanged,
  userRole,
}: {
  onChanged: () => void;
  userRole: string;
}) {
  const canEdit = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN' || userRole === 'EDITOR';
  const canDelete = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN';
  const toast = useAdminToast();
  const [subTab, setSubTab] = useState<'templates' | 'faqs'>('templates');
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [loading, setLoading] = useState(true);

  // Template Dialog state
  const [tplOpen, setTplOpen] = useState(false);
  const [tplId, setTplId] = useState<string | null>(null);
  const [tplTitle, setTplTitle] = useState('');
  const [tplModalTitle, setTplModalTitle] = useState('');
  const [tplDesc, setTplDesc] = useState('');
  const [tplTags, setTplTags] = useState('#NextJS, #RevolutAPI');
  const [tplIcon, setTplIcon] = useState<'monitor' | 'clock' | 'square'>('monitor');
  const [tplPublished, setTplPublished] = useState(true);
  const [tplOrder, setTplOrder] = useState(0);

  // FAQ Dialog state
  const [faqOpen, setFaqOpen] = useState(false);
  const [faqId, setFaqId] = useState<string | null>(null);
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');
  const [faqOrder, setFaqOrder] = useState(0);
  const [faqPublished, setFaqPublished] = useState(true);

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [tplPage, setTplPage] = useState(1);
  const [tplPageSize, setTplPageSize] = useState(10);
  const [faqPage, setFaqPage] = useState(1);
  const [faqPageSize, setFaqPageSize] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: 'tpl' | 'faq';
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const targetLabel = deleteTarget.label;
    const targetKind = deleteTarget.kind === 'tpl' ? 'White-label kit' : 'FAQ';
    setDeleting(true);
    try {
      const endpoint =
        deleteTarget.kind === 'tpl'
          ? `/api/admin/white-label/${deleteTarget.id}`
          : `/api/admin/faqs/${deleteTarget.id}`;
      const res = await fetch(endpoint, { method: 'DELETE' });
      if (res.ok) {
        setDeleteTarget(null);
        toast.success(`${targetKind} "${targetLabel}" moved to trash.`);
        await loadAll();
        onChanged();
      } else {
        setDeleteTarget(null);
        toast.error(`Could not delete ${targetKind.toLowerCase()}.`);
      }
    } finally {
      setDeleting(false);
    }
  };

  const pagedTemplates = templates.slice((tplPage - 1) * tplPageSize, tplPage * tplPageSize);
  const pagedFaqs = faqs.slice((faqPage - 1) * faqPageSize, faqPage * faqPageSize);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [tRes, fRes] = await Promise.all([
        fetch('/api/admin/white-label'),
        fetch('/api/admin/faqs'),
      ]);
      const tData = await tRes.json();
      const fData = await fRes.json();
      setTemplates(tData.items || []);
      setFaqs(fData.items || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const tags = tplTags
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await fetch(
        tplId ? `/api/admin/white-label/${tplId}` : '/api/admin/white-label',
        {
          method: tplId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: tplTitle,
            modalTitle: tplModalTitle || tplTitle,
            description: tplDesc,
            tags,
            iconKey: tplIcon,
            isPublished: tplPublished,
            sortOrder: tplOrder,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save template.');
        return;
      }
      setTplOpen(false);
      toast.success(tplId ? `Updated white-label kit "${tplTitle}".` : `Created white-label kit "${tplTitle}".`);
      await loadAll();
      onChanged();
    } finally {
      setSaving(false);
    }
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await fetch(faqId ? `/api/admin/faqs/${faqId}` : '/api/admin/faqs', {
        method: faqId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: faqQ,
          answer: faqA,
          sortOrder: faqOrder,
          isPublished: faqPublished,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save FAQ.');
        return;
      }
      setFaqOpen(false);
      toast.success(faqId ? 'Updated FAQ entry.' : 'Created new FAQ entry.');
      await loadAll();
      onChanged();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <div className="admin-filter-pills">
          <button
            type="button"
            className={`admin-filter-pill ${subTab === 'templates' ? 'active' : ''}`}
            onClick={() => {
              setSubTab('templates');
              void trackAdminView({
                kind: 'PAGE_VIEW',
                pageKey: 'catalog',
                subSection: 'White-Label Templates',
              });
            }}
          >
            White-Label Templates ({templates.length})
          </button>
          <button
            type="button"
            className={`admin-filter-pill ${subTab === 'faqs' ? 'active' : ''}`}
            onClick={() => {
              setSubTab('faqs');
              void trackAdminView({
                kind: 'PAGE_VIEW',
                pageKey: 'catalog',
                subSection: 'Services FAQs',
              });
            }}
          >
            Services FAQs ({faqs.length})
          </button>
        </div>

        {canEdit && (
          <button
            type="button"
            className="admin-btn-primary"
            onClick={() => {
              setError('');
              if (subTab === 'templates') {
                setTplId(null);
                setTplTitle('');
                setTplModalTitle('');
                setTplDesc('');
                setTplTags('#NextJS, #RevolutAPI');
                setTplIcon('monitor');
                setTplPublished(true);
                setTplOrder(templates.length + 1);
                setTplOpen(true);
              } else {
                setFaqId(null);
                setFaqQ('');
                setFaqA('');
                setFaqOrder(faqs.length + 1);
                setFaqPublished(true);
                setFaqOpen(true);
              }
            }}
          >
            <Plus size={15} /> {subTab === 'templates' ? 'New Template' : 'New FAQ'}
          </button>
        )}
      </div>

      {subTab === 'templates' ? (
        <div tabIndex={0} role="region" aria-label="White-label templates" className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    Loading templates...
                  </td>
                </tr>
              ) : (
                pagedTemplates.map((tpl) => (
                  <tr key={tpl.id}>
                    <th scope="row">{tpl.modalTitle}</th>
                    <td data-label="Description" style={{ maxWidth: '380px' }}>
                      {tpl.description}
                    </td>
                    <td data-label="Status">
                      <span
                        className={`admin-badge ${
                          tpl.isPublished ? 'badge-success' : 'badge-neutral'
                        }`}
                      >
                        {tpl.isPublished ? 'LIVE' : 'HIDDEN'}
                      </span>
                    </td>
                    <td data-label="Actions">
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {canEdit ? (
                          <button
                            type="button"
                            className="admin-btn-secondary"
                            style={{ padding: '6px 10px' }}
                            onClick={() => {
                              setError('');
                              setTplId(tpl.id);
                              setTplTitle(tpl.title);
                              setTplModalTitle(tpl.modalTitle);
                              setTplDesc(tpl.description);
                              try {
                                const arr = JSON.parse(tpl.tagsJson);
                                setTplTags(Array.isArray(arr) ? arr.join(', ') : '');
                              } catch {
                                setTplTags('');
                              }
                              setTplIcon(tpl.iconKey);
                              setTplPublished(tpl.isPublished);
                              setTplOrder(tpl.sortOrder);
                              setTplOpen(true);
                            }}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                        ) : (
                          <span className="admin-badge badge-neutral">READ-ONLY</span>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            className="admin-btn-danger"
                            style={{ padding: '6px 9px' }}
                            onClick={() =>
                              setDeleteTarget({ kind: 'tpl', id: tpl.id, label: tpl.modalTitle })
                            }
                            aria-label={`Delete ${tpl.modalTitle}`}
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
      ) : (
        <div tabIndex={0} role="region" aria-label="Services FAQs" className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Question</th>
                <th>Answer Excerpt</th>
                <th>Order</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    Loading FAQs...
                  </td>
                </tr>
              ) : (
                pagedFaqs.map((faq) => (
                  <tr key={faq.id}>
                    <th scope="row" style={{ fontFamily: 'var(--font-serif)', maxWidth: '280px' }}>
                      {faq.question}
                    </th>
                    <td data-label="Answer" style={{ maxWidth: '380px' }}>
                      {faq.answer}
                    </td>
                    <td data-label="Order">{faq.sortOrder}</td>
                    <td data-label="Actions">
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {canEdit ? (
                          <button
                            type="button"
                            className="admin-btn-secondary"
                            style={{ padding: '6px 10px' }}
                            onClick={() => {
                              setError('');
                              setFaqId(faq.id);
                              setFaqQ(faq.question);
                              setFaqA(faq.answer);
                              setFaqOrder(faq.sortOrder);
                              setFaqPublished(faq.isPublished);
                              setFaqOpen(true);
                            }}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                        ) : (
                          <span className="admin-badge badge-neutral">READ-ONLY</span>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            className="admin-btn-danger"
                            style={{ padding: '6px 9px' }}
                            onClick={() =>
                              setDeleteTarget({ kind: 'faq', id: faq.id, label: faq.question })
                            }
                            aria-label={`Delete FAQ ${faq.question}`}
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
      )}

      {subTab === 'templates' ? (
        <TablePagination
          page={tplPage}
          pageSize={tplPageSize}
          totalCount={templates.length}
          onPageChange={setTplPage}
          onPageSizeChange={(next) => {
            setTplPageSize(next);
            setTplPage(1);
          }}
          itemLabel="templates"
        />
      ) : (
        <TablePagination
          page={faqPage}
          pageSize={faqPageSize}
          totalCount={faqs.length}
          onPageChange={setFaqPage}
          onPageSizeChange={(next) => {
            setFaqPageSize(next);
            setFaqPage(1);
          }}
          itemLabel="FAQs"
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="CONFIRM SOFT DELETE"
        message={
          deleteTarget ? (
            <>
              Move <strong>{deleteTarget.label}</strong> to the deleted records archive? Only a{' '}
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

      {/* White-Label Template Dialog */}
      <AdminDialog
        open={tplOpen}
        onClose={() => setTplOpen(false)}
        title={tplId ? 'EDIT WHITE-LABEL KIT' : 'NEW WHITE-LABEL KIT'}
        footer={
          <>
            <button type="button" className="admin-btn-secondary" onClick={() => setTplOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="tpl-form" className="admin-btn-primary" disabled={saving}>
              <Check size={14} /> {saving ? 'SAVING...' : 'Save Template'}
            </button>
          </>
        }
      >
        <form id="tpl-form" onSubmit={handleSaveTemplate} className="admin-form">
          {error && <div className="admin-alert admin-alert-error">{error}</div>}
          <div className="admin-field">
            <label htmlFor="tpl-modal-title" className="admin-label">
              DISPLAY TITLE
            </label>
            <input
              id="tpl-modal-title"
              required
              value={tplModalTitle}
              onChange={(e) => {
                setTplModalTitle(e.target.value);
                if (!tplId) setTplTitle(e.target.value.toUpperCase());
              }}
              className="admin-input"
            />
          </div>
          <div className="admin-field">
            <label htmlFor="tpl-title" className="admin-label">
              UPPERCASE CARD HEADING
            </label>
            <input
              id="tpl-title"
              required
              value={tplTitle}
              onChange={(e) => setTplTitle(e.target.value)}
              className="admin-input"
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 90px', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="tpl-icon" className="admin-label">
                ICON
              </label>
              <select
                id="tpl-icon"
                value={tplIcon}
                onChange={(e) => setTplIcon(e.target.value as 'monitor' | 'clock' | 'square')}
                className="admin-select"
              >
                <option value="monitor">Monitor</option>
                <option value="clock">Clock</option>
                <option value="square">Square</option>
              </select>
            </div>
            <div className="admin-field">
              <label htmlFor="tpl-tags" className="admin-label">
                TAGS (COMMA SEPARATED)
              </label>
              <input
                id="tpl-tags"
                value={tplTags}
                onChange={(e) => setTplTags(e.target.value)}
                className="admin-input"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="tpl-order" className="admin-label">
                ORDER
              </label>
              <input
                id="tpl-order"
                type="number"
                value={tplOrder}
                onChange={(e) => setTplOrder(Number(e.target.value) || 0)}
                className="admin-input"
              />
            </div>
          </div>
          <div className="admin-field">
            <label htmlFor="tpl-desc" className="admin-label">
              DESCRIPTION
            </label>
            <textarea
              id="tpl-desc"
              required
              rows={3}
              value={tplDesc}
              onChange={(e) => setTplDesc(e.target.value)}
              className="admin-textarea"
            />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={tplPublished}
              onChange={(e) => setTplPublished(e.target.checked)}
            />
            <span className="admin-label">Published in Marketplace</span>
          </label>
        </form>
      </AdminDialog>

      {/* FAQ Dialog */}
      <AdminDialog
        open={faqOpen}
        onClose={() => setFaqOpen(false)}
        title={faqId ? 'EDIT FAQ ITEM' : 'NEW FAQ ITEM'}
        footer={
          <>
            <button type="button" className="admin-btn-secondary" onClick={() => setFaqOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="faq-form" className="admin-btn-primary" disabled={saving}>
              <Check size={14} /> {saving ? 'SAVING...' : 'Save FAQ'}
            </button>
          </>
        }
      >
        <form id="faq-form" onSubmit={handleSaveFaq} className="admin-form">
          {error && <div className="admin-alert admin-alert-error">{error}</div>}
          <div className="admin-field">
            <label htmlFor="faq-q" className="admin-label">
              QUESTION
            </label>
            <input
              id="faq-q"
              required
              value={faqQ}
              onChange={(e) => setFaqQ(e.target.value)}
              className="admin-input"
            />
          </div>
          <div className="admin-field">
            <label htmlFor="faq-a" className="admin-label">
              ANSWER
            </label>
            <textarea
              id="faq-a"
              required
              rows={4}
              value={faqA}
              onChange={(e) => setFaqA(e.target.value)}
              className="admin-textarea"
            />
          </div>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div className="admin-field" style={{ width: '100px' }}>
              <label htmlFor="faq-order" className="admin-label">
                ORDER
              </label>
              <input
                id="faq-order"
                type="number"
                value={faqOrder}
                onChange={(e) => setFaqOrder(Number(e.target.value) || 0)}
                className="admin-input"
              />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={faqPublished}
                onChange={(e) => setFaqPublished(e.target.checked)}
              />
              <span className="admin-label">Visible on Services page</span>
            </label>
          </div>
        </form>
      </AdminDialog>
    </div>
  );
}

