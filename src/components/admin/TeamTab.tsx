'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Plus, Pencil, Trash2, Check, Eye, Upload, ExternalLink } from 'lucide-react';
import AdminDialog from './AdminDialog';
import ConfirmDialog from './ConfirmDialog';
import TablePagination from './TablePagination';
import { useAdminToast } from './AdminToastProvider';
import { trackAdminView } from '@/lib/audit-client';
import { truncateText } from '@/lib/sanitize-html';

interface TeamMemberRow {
  id: string;
  slug: string;
  name: string;
  role: string;
  specialty: string;
  bio: string;
  imageUrl: string;
  linkedinUrl: string | null;
  email: string | null;
  isPublished: boolean;
  sortOrder: number;
}

export default function TeamTab({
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

  const [items, setItems] = useState<TeamMemberRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingMember, setViewingMember] = useState<TeamMemberRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TeamMemberRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [role, setRole] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [bio, setBio] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [email, setEmail] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [sortOrder, setSortOrder] = useState(1);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadTeam = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/team');
      const data = await res.json().catch(() => null);
      if (res.ok) {
        setItems(data?.items || []);
      } else {
        toast.error(data?.error || `Could not load team members (HTTP ${res.status}).`);
      }
    } catch {
      toast.error('Network error loading team members.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void loadTeam();
  }, [loadTeam]);

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setRole('');
    setSpecialty('');
    setBio('');
    setImageUrl('/assets/530464ff4e5866910336750296e168d95002ddf1.png');
    setLinkedinUrl('');
    setEmail('');
    setIsPublished(true);
    setSortOrder(items.length + 1);
    setError('');
    setDialogOpen(true);
  };

  const openEdit = (m: TeamMemberRow) => {
    setEditingId(m.id);
    setName(m.name);
    setSlug(m.slug);
    setRole(m.role);
    setSpecialty(m.specialty || '');
    setBio(m.bio);
    setImageUrl(m.imageUrl);
    setLinkedinUrl(m.linkedinUrl || '');
    setEmail(m.email || '');
    setIsPublished(m.isPublished);
    setSortOrder(m.sortOrder);
    setError('');
    setDialogOpen(true);
  };

  const handlePortraitUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/team/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = data?.error || `Could not upload portrait (HTTP ${res.status}).`;
        setError(msg);
        toast.error(msg);
        return;
      }
      if (data?.url) {
        setImageUrl(data.url);
      }
      toast.success('Portrait uploaded. Save member to publish changes.');
    } catch {
      setError('Network error uploading portrait.');
      toast.error('Network error uploading portrait.');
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
      const res = await fetch(editingId ? `/api/admin/team/${editingId}` : '/api/admin/team', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          slug,
          role,
          specialty,
          bio,
          imageUrl,
          linkedinUrl: linkedinUrl.trim() || null,
          email: email.trim() || null,
          isPublished,
          sortOrder: Number(sortOrder) || 0,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || `Could not save team member (HTTP ${res.status}).`);
        return;
      }
      setDialogOpen(false);
      toast.success(
        editingId ? `Updated "${name}" on /teams.` : `Added "${name}" to /teams.`
      );
      await loadTeam();
      onChanged();
    } catch {
      setError('Network error saving team member.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/team/${deleteTarget.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || 'Could not delete team member.');
        return;
      }
      toast.info(`Moved "${deleteTarget.name}" to Deleted Records.`);
      setDeleteTarget(null);
      await loadTeam();
      onChanged();
    } finally {
      setDeleting(false);
    }
  };

  const pageItems = items.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <section className="admin-card">
        <div className="admin-card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h2 className="admin-card-title">TEAM MEMBERS (/TEAMS)</h2>
            <span className="admin-badge badge-olive">{items.length} MEMBERS</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <a
              href="/teams"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-btn-secondary"
              style={{ textDecoration: 'none' }}
            >
              View /teams <ExternalLink size={13} />
            </a>
            {canEdit && (
              <button type="button" onClick={openCreate} className="admin-btn-primary">
                <Plus size={14} /> Add Team Member
              </button>
            )}
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Member</th>
                <th>Role</th>
                <th>Specialty</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ color: 'var(--admin-text-muted)' }}>
                    Loading team members...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ color: 'var(--admin-text-muted)' }}>
                    No team members configured yet.
                  </td>
                </tr>
              ) : (
                pageItems.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <span className="admin-badge badge-neutral">#{m.sortOrder}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={m.imageUrl}
                          alt={m.name}
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '6px',
                            objectFit: 'cover',
                            objectPosition: 'center top',
                            background: 'linear-gradient(180deg, #d7d7cc 0%, #9da7ab 100%)',
                            border: '1px solid var(--admin-border)',
                            flexShrink: 0,
                          }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--admin-text)' }} title={m.name}>
                            {truncateText(m.name, 34)}
                          </div>
                          <div
                            style={{
                              fontFamily: "'Fira Code', var(--font-mono)",
                              fontSize: '0.68rem',
                              color: 'var(--admin-text-muted)',
                            }}
                          >
                            /{truncateText(m.slug, 32)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--admin-text)' }} title={m.role}>
                      {truncateText(m.role, 38)}
                    </td>
                    <td
                      style={{ color: 'var(--admin-text-muted)', fontSize: '0.86rem' }}
                      title={m.specialty || undefined}
                    >
                      {m.specialty ? truncateText(m.specialty, 48) : '—'}
                    </td>
                    <td>
                      <span
                        className={`admin-badge ${
                          m.isPublished ? 'badge-success' : 'badge-neutral'
                        }`}
                      >
                        {m.isPublished ? 'PUBLISHED' : 'HIDDEN'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="admin-btn-secondary"
                          style={{ padding: '5px 10px' }}
                          onClick={() => {
                            setViewingMember(m);
                            void trackAdminView({
                              kind: 'RECORD_VIEWED',
                              pageKey: 'team',
                              subSection: 'Team Member',
                              resourceTitle: m.name,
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
                            onClick={() => openEdit(m)}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            className="admin-btn-danger"
                            onClick={() => setDeleteTarget(m)}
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
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setPage(1);
          }}
          itemLabel="members"
        />
      </section>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="REMOVE TEAM MEMBER"
        confirmLabel="Move to Trash"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        message={
          deleteTarget ? (
            <p style={{ margin: 0 }}>
              Move <strong>{deleteTarget.name}</strong> ({deleteTarget.role}) to the deleted records
              bin? They will no longer appear on the public <code>/teams</code> page until restored.
            </p>
          ) : null
        }
      />

      {/* Preview Dialog */}
      <AdminDialog
        open={Boolean(viewingMember)}
        onClose={() => setViewingMember(null)}
        title={viewingMember ? `TEAM PROFILE — ${viewingMember.name.toUpperCase()}` : ''}
        maxWidth="620px"
        footer={
          <>
            {canEdit && viewingMember && (
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => {
                  const target = viewingMember;
                  setViewingMember(null);
                  openEdit(target);
                }}
              >
                <Pencil size={14} /> Edit Member
              </button>
            )}
            <button
              type="button"
              className="admin-btn-primary"
              onClick={() => setViewingMember(null)}
            >
              Close
            </button>
          </>
        }
      >
        {viewingMember && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '18px', alignItems: 'center', flexWrap: 'wrap' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={viewingMember.imageUrl}
                alt={viewingMember.name}
                style={{
                  width: '104px',
                  height: '108px',
                  borderRadius: '8px',
                  objectFit: 'cover',
                  objectPosition: 'center top',
                  background: 'linear-gradient(180deg, #d7d7cc 0%, #9da7ab 100%)',
                  border: '1px solid var(--admin-border)',
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <span
                    className={`admin-badge ${
                      viewingMember.isPublished ? 'badge-success' : 'badge-neutral'
                    }`}
                  >
                    {viewingMember.isPublished ? 'PUBLISHED' : 'HIDDEN'}
                  </span>
                  <span className="admin-badge badge-olive">Order #{viewingMember.sortOrder}</span>
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-agdasima)',
                    fontSize: '1.5rem',
                    fontWeight: 700,
                    color: 'var(--admin-text)',
                  }}
                >
                  {viewingMember.name}
                </div>
                <div
                  style={{
                    fontFamily: "'Fira Code', var(--font-mono)",
                    fontSize: '0.78rem',
                    color: 'var(--admin-text-muted)',
                  }}
                >
                  {viewingMember.role}
                </div>
              </div>
            </div>

            {viewingMember.specialty && (
              <div>
                <div className="admin-label">SPECIALTY</div>
                <div style={{ color: 'var(--admin-text)', fontWeight: 600 }}>
                  {viewingMember.specialty}
                </div>
              </div>
            )}

            <div>
              <div className="admin-label">SLIDE-UP HOVER BIO</div>
              <p style={{ margin: 0, lineHeight: 1.6, color: 'var(--admin-text)' }}>
                {viewingMember.bio}
              </p>
            </div>

            {(viewingMember.linkedinUrl || viewingMember.email) && (
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {viewingMember.linkedinUrl && (
                  <a
                    href={viewingMember.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-inline-link"
                  >
                    LinkedIn Profile ↗
                  </a>
                )}
                {viewingMember.email && (
                  <a href={`mailto:${viewingMember.email}`} className="admin-inline-link">
                    {viewingMember.email}
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </AdminDialog>

      {/* Create / Edit Dialog */}
      <AdminDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editingId ? 'EDIT TEAM MEMBER' : 'ADD TEAM MEMBER'}
        maxWidth="680px"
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
              form="team-member-form"
              className="admin-btn-primary"
              disabled={saving || uploading}
            >
              <Check size={14} /> {saving ? 'SAVING...' : 'Save Member'}
            </button>
          </>
        }
      >
        <form id="team-member-form" onSubmit={handleSave} className="admin-form">
          {error && <div className="admin-alert admin-alert-error">{error}</div>}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="team-name" className="admin-label">
                FULL NAME
              </label>
              <input
                id="team-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Valerie Wilcox"
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="team-role" className="admin-label">
                ROLE / TITLE
              </label>
              <input
                id="team-role"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Founder and CEO"
                className="admin-input"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="team-specialty" className="admin-label">
                SPECIALTY TAG (SHOWN ON HOVER)
              </label>
              <input
                id="team-specialty"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="e.g. AI Strategy & Enterprise Governance"
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="team-order" className="admin-label">
                SORT ORDER
              </label>
              <input
                id="team-order"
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
            <label htmlFor="team-image-url" className="admin-label">
              PORTRAIT IMAGE (UPLOAD OR ASSET PATH / URL)
            </label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              {imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageUrl}
                  alt="Portrait preview"
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '6px',
                    objectFit: 'cover',
                    objectPosition: 'center top',
                    background: 'linear-gradient(180deg, #d7d7cc 0%, #9da7ab 100%)',
                    border: '1px solid var(--admin-border)',
                    flexShrink: 0,
                  }}
                />
              )}
              <input
                id="team-image-url"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/assets/...png or /api/uploads/team/..."
                className="admin-input"
                style={{ flex: 1, minWidth: '200px' }}
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handlePortraitUpload}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="admin-btn-secondary"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={13} /> {uploading ? 'Uploading...' : 'Upload Portrait'}
              </button>
            </div>
          </div>

          <div className="admin-field">
            <label htmlFor="team-bio" className="admin-label">
              BIO / DETAILS (REVEALED ON CARD HOVER)
            </label>
            <textarea
              id="team-bio"
              required
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Concise summary of responsibilities, domain expertise, and systems owned..."
              className="admin-textarea"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="team-linkedin" className="admin-label">
                LINKEDIN URL (OPTIONAL)
              </label>
              <input
                id="team-linkedin"
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="team-email" className="admin-label">
                WORK EMAIL (OPTIONAL)
              </label>
              <input
                id="team-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@phoennixai.com"
                className="admin-input"
              />
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
              Published on public /teams page
            </span>
          </label>
        </form>
      </AdminDialog>
    </div>
  );
}
