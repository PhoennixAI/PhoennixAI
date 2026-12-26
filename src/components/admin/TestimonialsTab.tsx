'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Plus, Pencil, Trash2, Check, Eye, Upload } from 'lucide-react';
import AdminDialog from './AdminDialog';
import ConfirmDialog from './ConfirmDialog';
import TablePagination from './TablePagination';
import { useAdminToast } from './AdminToastProvider';
import { trackAdminView } from '@/lib/audit-client';
import { truncateText } from '@/lib/sanitize-html';

interface TestimonialRow {
  id: string;
  slug: string;
  name: string;
  role: string;
  quote: string;
  avatarUrl: string;
  isPublished: boolean;
  sortOrder: number;
}

export default function TestimonialsTab({
  onChanged,
  userRole,
}: {
  onChanged: () => void;
  userRole: string;
}) {
  const canEdit = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN' || userRole === 'EDITOR';
  const canDelete = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN';
  const toast = useAdminToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [items, setItems] = useState<TestimonialRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingItem, setViewingItem] = useState<TestimonialRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TestimonialRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [role, setRole] = useState('');
  const [quote, setQuote] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('/assets/testimonial-chris.jpg');
  const [isPublished, setIsPublished] = useState(true);
  const [sortOrder, setSortOrder] = useState(1);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadTestimonials = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/testimonials');
      const data = await res.json().catch(() => null);
      if (res.ok) {
        setItems(data?.items || []);
      } else {
        toast.error(data?.error || `Could not load testimonials (HTTP ${res.status}).`);
      }
    } catch {
      toast.error('Network error loading testimonials.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void loadTestimonials();
  }, [loadTestimonials]);

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setRole('');
    setQuote('');
    setAvatarUrl('/assets/testimonial-chris.jpg');
    setIsPublished(true);
    setSortOrder(items.length + 1);
    setError('');
    setDialogOpen(true);
  };

  const openEdit = (t: TestimonialRow) => {
    setEditingId(t.id);
    setName(t.name);
    setSlug(t.slug);
    setRole(t.role);
    setQuote(t.quote);
    setAvatarUrl(t.avatarUrl);
    setIsPublished(t.isPublished);
    setSortOrder(t.sortOrder);
    setError('');
    setDialogOpen(true);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/testimonials/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = data?.error || `Could not upload avatar (HTTP ${res.status}).`;
        setError(msg);
        toast.error(msg);
        return;
      }
      if (data?.url) {
        setAvatarUrl(data.url);
      }
      toast.success('Avatar uploaded. Save testimonial to publish changes.');
    } catch {
      setError('Network error uploading avatar.');
      toast.error('Network error uploading avatar.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const res = await fetch(
        editingId ? `/api/admin/testimonials/${editingId}` : '/api/admin/testimonials',
        {
          method: editingId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            slug,
            role,
            quote,
            avatarUrl,
            isPublished,
            sortOrder: Number(sortOrder) || 0,
          }),
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || `Could not save testimonial (HTTP ${res.status}).`);
        return;
      }
      setDialogOpen(false);
      toast.success(
        editingId
          ? `Updated testimonial from "${data?.item?.name || name}".`
          : `Added "${data?.item?.name || name}" to home page testimonials.`
      );
      await loadTestimonials();
      onChanged();
    } catch {
      setError('Network error saving testimonial.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const deletedName = deleteTarget.name;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/testimonials/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        toast.error(data?.error || 'Could not delete testimonial.');
        return;
      }
      setDeleteTarget(null);
      toast.success(`Testimonial from "${deletedName}" moved to trash.`);
      await loadTestimonials();
      onChanged();
    } finally {
      setDeleting(false);
    }
  };

  const pagedItems = items.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="admin-card">
        <div className="admin-card-header">
          <div>
            <h2 className="admin-card-title">CLIENT TESTIMONIALS</h2>
            <p className="admin-card-subtitle">
              Manage the client quotes and avatars displayed in the Testimonials section on the home page.
            </p>
          </div>
          {canEdit && (
            <button type="button" onClick={openCreate} className="admin-btn-primary">
              <Plus size={14} /> Add Testimonial
            </button>
          )}
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ORDER</th>
                <th>CLIENT</th>
                <th>QUOTE</th>
                <th>STATUS</th>
                <th style={{ textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '32px' }}>
                    Loading testimonials...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '32px' }}>
                    No testimonials configured yet.
                  </td>
                </tr>
              ) : (
                pagedItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className="admin-badge badge-neutral">#{item.sortOrder}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.avatarUrl}
                          alt={item.name}
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            objectPosition: 'center top',
                            background: '#ebece7',
                            flexShrink: 0,
                          }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--admin-text)' }} title={item.name}>
                            {truncateText(item.name, 36)}
                          </div>
                          <div
                            title={item.role}
                            style={{
                              fontFamily: "'Fira Code', var(--font-mono)",
                              fontSize: '0.7rem',
                              color: 'var(--admin-text-muted)',
                            }}
                          >
                            {truncateText(item.role, 38)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td
                      title={item.quote}
                      style={{ maxWidth: '380px', color: 'var(--admin-text-muted)' }}
                    >
                      {truncateText(item.quote, 90)}
                    </td>
                    <td>
                      <span
                        className={`admin-badge ${
                          item.isPublished ? 'badge-success' : 'badge-neutral'
                        }`}
                      >
                        {item.isPublished ? 'PUBLISHED' : 'HIDDEN'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="admin-btn-secondary"
                          style={{ padding: '5px 10px' }}
                          onClick={() => {
                            setViewingItem(item);
                            void trackAdminView({
                              kind: 'RECORD_VIEWED',
                              pageKey: 'testimonials',
                              subSection: 'Testimonial',
                              resourceTitle: item.name,
                            });
                          }}
                        >
                          <Eye size={13} /> View
                        </button>
                        {canEdit && (
                          <button
                            type="button"
                            className="admin-btn-secondary"
                            style={{ padding: '5px 10px' }}
                            onClick={() => openEdit(item)}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            className="admin-btn-danger"
                            onClick={() => setDeleteTarget(item)}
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
          itemLabel="testimonials"
        />
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="DELETE TESTIMONIAL"
        confirmLabel="Move to Trash"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        message={
          deleteTarget ? (
            <p style={{ margin: 0 }}>
              Move testimonial from <strong>{deleteTarget.name}</strong> to the deleted records
              bin? It will no longer appear on the home page until restored.
            </p>
          ) : null
        }
      />

      {/* View Dialog */}
      <AdminDialog
        open={Boolean(viewingItem)}
        onClose={() => setViewingItem(null)}
        title={viewingItem ? viewingItem.name : 'VIEW TESTIMONIAL'}
        maxWidth="540px"
        footer={
          <>
            {viewingItem && canEdit && (
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => {
                  const target = viewingItem;
                  setViewingItem(null);
                  openEdit(target);
                }}
              >
                <Pencil size={13} /> Edit Testimonial
              </button>
            )}
            <button
              type="button"
              className="admin-btn-primary"
              onClick={() => setViewingItem(null)}
            >
              Close
            </button>
          </>
        }
      >
        {viewingItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={viewingItem.avatarUrl}
                alt={viewingItem.name}
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  objectPosition: 'center top',
                  background: '#ebece7',
                }}
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--admin-text)' }}>
                  {viewingItem.name}
                </div>
                <div
                  style={{
                    fontFamily: "'Fira Code', var(--font-mono)",
                    fontSize: '0.74rem',
                    color: 'var(--admin-text-muted)',
                  }}
                >
                  {viewingItem.role}
                </div>
              </div>
            </div>

            <blockquote
              style={{
                margin: 0,
                padding: '14px 16px',
                borderLeft: '3px solid var(--primary-olive)',
                background: 'var(--bg-sand)',
                fontSize: '0.96rem',
                lineHeight: 1.6,
              }}
            >
              {viewingItem.quote}
            </blockquote>
          </div>
        )}
      </AdminDialog>

      {/* Create / Edit Dialog */}
      <AdminDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editingId ? 'EDIT TESTIMONIAL' : 'ADD TESTIMONIAL'}
        maxWidth="620px"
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
              form="testimonial-editor-form"
              className="admin-btn-primary"
              disabled={saving || uploading}
            >
              <Check size={14} /> {saving ? 'SAVING...' : 'Save Testimonial'}
            </button>
          </>
        }
      >
        <form id="testimonial-editor-form" onSubmit={handleSave} className="admin-form">
          {error && <div className="admin-alert admin-alert-error">{error}</div>}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="t-name" className="admin-label">
                CLIENT NAME
              </label>
              <input
                id="t-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Chris Johnson"
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="t-order" className="admin-label">
                ORDER
              </label>
              <input
                id="t-order"
                type="number"
                min={0}
                max={9999}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="admin-input"
              />
            </div>
          </div>

          <div className="admin-field">
            <label htmlFor="t-role" className="admin-label">
              ROLE &amp; COMPANY
            </label>
            <input
              id="t-role"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. SENIOR DIRECTOR, ACME"
              className="admin-input"
            />
          </div>

          <div className="admin-field">
            <label htmlFor="t-quote" className="admin-label">
              TESTIMONIAL QUOTE
            </label>
            <textarea
              id="t-quote"
              required
              rows={3}
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              placeholder="Write what the client shared about working with PhoennixAI..."
              className="admin-textarea"
            />
          </div>

          <div className="admin-field">
            <label htmlFor="t-avatar" className="admin-label">
              CLIENT AVATAR (UPLOAD OR ASSET PATH / URL)
            </label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              {avatarUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt="Avatar preview"
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    objectPosition: 'center top',
                    background: '#ebece7',
                    border: '1px solid var(--admin-border)',
                    flexShrink: 0,
                  }}
                />
              )}
              <input
                id="t-avatar"
                required
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                className="admin-input"
                style={{ flex: 1, minWidth: '200px' }}
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleAvatarUpload}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="admin-btn-secondary"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={13} /> {uploading ? 'Uploading...' : 'Upload Avatar'}
              </button>
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
              Published on home page
            </span>
          </label>
        </form>
      </AdminDialog>
    </div>
  );
}
