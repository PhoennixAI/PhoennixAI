'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Plus, Pencil, Trash2, Check, Star, Eye, Upload } from 'lucide-react';
import AdminDialog from './AdminDialog';
import ConfirmDialog from './ConfirmDialog';
import RichTextEditor from './RichTextEditor';
import TablePagination from './TablePagination';
import SafeRichContent from '@/components/SafeRichContent';
import { useAdminToast } from './AdminToastProvider';
import { stripHtmlToText, truncateText } from '@/lib/sanitize-html';
import { trackAdminView } from '@/lib/audit-client';

interface BlogSection {
  heading: string;
  body: string;
}

interface BlogPostRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  categoryLabel: string;
  filterKey: 'STRATEGY' | 'USE CASES' | 'TECHNICAL';
  readTime: string;
  author: string;
  dateLabel: string;
  featuredImage: string | null;
  imagePosition: string | null;
  sectionsJson: string;
  isFeatured: boolean;
  isPublished: boolean;
}

const IMAGE_PRESETS = [
  { label: 'Default (Unified Pipeline Graphic)', value: '/deebe988389530890b26e194296bfa9a865cec79.png' },
  { label: 'Building vs Licensing Split', value: '/602ec486ec4ca68b87a70af91a0b1fa3f653a4a4.png' },
  { label: '3-Step Operations Audit Diagram', value: '/357f32302b6a7244c3eb0dd9704146940e0a1c26.png' },
  { label: 'Engineering Team Photo', value: '/4aab6c8d58067ba737eb712f3c3b937608b12580.jpg' },
  { label: 'New Client Onboarding Diagram', value: '/assets/722c744467e377fa9ec67c784416c07c8ba18336%20(1).png' },
  { label: 'Automated Input/Process/Output Diagram', value: '/assets/10f237de96a6524db2b7c795ca43ce0992bc32a5%20(1).png' },
];

export default function BlogTab({
  onChanged,
  userRole,
  currentUser,
}: {
  onChanged: () => void;
  userRole: string;
  currentUser?: { fullName: string; jobTitle?: string | null };
}) {
  const canEdit = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN' || userRole === 'EDITOR';
  const canDelete = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN';
  const toast = useAdminToast();
  const [items, setItems] = useState<BlogPostRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingPost, setViewingPost] = useState<BlogPostRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BlogPostRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [categoryLabel, setCategoryLabel] = useState('ENTERPRISE AI STRATEGY');
  const [filterKey, setFilterKey] = useState<'STRATEGY' | 'USE CASES' | 'TECHNICAL'>('STRATEGY');
  const [readTime, setReadTime] = useState('8 min read');
  const [author, setAuthor] = useState('PHOENNIXAI TEAM');
  const [dateLabel, setDateLabel] = useState('19 Nov, 2026');
  const [featuredImage, setFeaturedImage] = useState('/deebe988389530890b26e194296bfa9a865cec79.png');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [sections, setSections] = useState<BlogSection[]>([{ heading: '', body: '' }]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  const uploadBlogImage = useCallback(
    async (file: File): Promise<string | null> => {
      const fd = new FormData();
      fd.append('file', file);
      try {
        const res = await fetch('/api/admin/posts/upload', {
          method: 'POST',
          body: fd,
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          const msg = data?.error || `Image upload failed (HTTP ${res.status}).`;
          setError(msg);
          toast.error(msg);
          return null;
        }
        return typeof data?.url === 'string' ? data.url : null;
      } catch {
        toast.error('Network error uploading image.');
        return null;
      }
    },
    [toast]
  );

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const url = await uploadBlogImage(file);
      if (url) {
        setFeaturedImage(url);
        toast.success('Cover image uploaded.');
      }
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  };

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/posts');
      const data = await res.json();
      setItems(data.items || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setExcerpt('');
    setCategoryLabel('ENTERPRISE AI STRATEGY');
    setFilterKey('STRATEGY');
    setReadTime('7 min read');
    setAuthor('PHOENNIXAI TEAM');
    setDateLabel(
      new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    );
    setFeaturedImage('/deebe988389530890b26e194296bfa9a865cec79.png');
    setIsFeatured(false);
    setIsPublished(true);
    setSections([{ heading: 'Key Architecture Insight', body: '' }]);
    setError('');
    setDialogOpen(true);
  };

  const openEdit = (post: BlogPostRow) => {
    setEditingId(post.id);
    setTitle(post.title);
    setSlug(post.slug);
    setExcerpt(post.excerpt);
    setCategoryLabel(post.categoryLabel);
    setFilterKey(post.filterKey);
    setReadTime(post.readTime);
    setAuthor(post.author);
    setDateLabel(post.dateLabel);
    setFeaturedImage(post.featuredImage || '/deebe988389530890b26e194296bfa9a865cec79.png');
    setIsFeatured(post.isFeatured);
    setIsPublished(post.isPublished);
    try {
      const parsed = JSON.parse(post.sectionsJson);
      setSections(Array.isArray(parsed) && parsed.length > 0 ? parsed : [{ heading: '', body: '' }]);
    } catch {
      setSections([{ heading: '', body: '' }]);
    }
    setError('');
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const hasEmptySection = sections.some(
      (sec) => stripHtmlToText(sec.body).length < 5 && !/<(img|table)\b/i.test(sec.body)
    );
    if (hasEmptySection) {
      setError('Each article section requires body content (text, image, or table).');
      return;
    }

    setSaving(true);

    const payload = {
      title,
      slug,
      excerpt,
      categoryLabel,
      filterKey,
      readTime,
      author,
      dateLabel,
      featuredImage,
      sections,
      isFeatured,
      isPublished,
    };

    try {
      const res = await fetch(editingId ? `/api/admin/posts/${editingId}` : '/api/admin/posts', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save article.');
        return;
      }
      setDialogOpen(false);
      toast.success(
        editingId
          ? `Updated article "${data.item?.title || title}".`
          : `Created article "${data.item?.title || title}".`
      );
      await loadPosts();
      onChanged();
    } catch {
      setError('Network error while saving article.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const deletedTitle = deleteTarget.title;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/posts/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        setDeleteTarget(null);
        toast.success(`Blog article "${deletedTitle}" moved to trash.`);
        await loadPosts();
        onChanged();
      } else {
        setDeleteTarget(null);
        toast.error('Could not delete blog article.');
      }
    } finally {
      setDeleting(false);
    }
  };

  const pagedItems = items.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">BLOG ARTICLES &amp; INSIGHTS ENGINE</h2>
        {canEdit && (
          <button type="button" className="admin-btn-primary" onClick={openCreate}>
            <Plus size={15} /> New Article
          </button>
        )}
      </div>

      <div tabIndex={0} role="region" aria-label="Blog articles table" className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Date / Read Time</th>
              <th>State</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  Loading blog articles...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  No blog articles created yet.
                </td>
              </tr>
            ) : (
              pagedItems.map((post) => (
                <tr key={post.id}>
                  <th
                    scope="row"
                    title={post.title}
                    style={{ fontFamily: 'var(--font-serif)', fontSize: '0.94rem', maxWidth: '280px' }}
                  >
                    {truncateText(post.title, 56)}
                  </th>
                  <td data-label="Category">
                    <span className="admin-badge badge-olive">{post.filterKey}</span>
                    <div
                      title={post.categoryLabel}
                      style={{
                        fontFamily: "'Fira Code', var(--font-mono)",
                        fontSize: '0.68rem',
                        color: 'var(--text-muted)',
                        marginTop: '4px',
                      }}
                    >
                      {truncateText(post.categoryLabel, 34)}
                    </div>
                  </td>
                  <td data-label="Date / Read Time">
                    <div>{post.dateLabel}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {post.readTime}
                    </div>
                  </td>
                  <td data-label="State">
                    <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                      <span
                        className={`admin-badge ${
                          post.isPublished ? 'badge-success' : 'badge-neutral'
                        }`}
                      >
                        {post.isPublished ? 'PUBLISHED' : 'DRAFT'}
                      </span>
                      {post.isFeatured && (
                        <span className="admin-badge badge-olive">
                          <Star size={10} /> FEATURED
                        </span>
                      )}
                    </div>
                  </td>
                  <td data-label="Actions">
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        style={{ padding: '6px 10px' }}
                        onClick={() => {
                          setViewingPost(post);
                          void trackAdminView({
                            kind: 'RECORD_VIEWED',
                            pageKey: 'blog',
                            subSection: 'Blog Article',
                            resourceTitle: post.title,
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
                          onClick={() => openEdit(post)}
                        >
                          <Pencil size={13} /> Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          className="admin-btn-danger"
                          style={{ padding: '6px 9px' }}
                          onClick={() => setDeleteTarget(post)}
                          aria-label={`Delete ${post.title}`}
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
        itemLabel="articles"
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="CONFIRM ARTICLE SOFT DELETE"
        message={
          deleteTarget ? (
            <>
              Move blog article <strong>{deleteTarget.title}</strong> to the deleted records
              archive? It will immediately hide from the public Blog page.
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

      {/* View Article Modal */}
      <AdminDialog
        open={Boolean(viewingPost)}
        onClose={() => setViewingPost(null)}
        title={viewingPost ? viewingPost.title : 'VIEW ARTICLE'}
        maxWidth="760px"
        footer={
          <>
            {viewingPost && canEdit && (
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => {
                  const target = viewingPost;
                  setViewingPost(null);
                  openEdit(target);
                }}
              >
                <Pencil size={13} /> Edit Article
              </button>
            )}
            <button
              type="button"
              className="admin-btn-primary"
              onClick={() => setViewingPost(null)}
            >
              Close
            </button>
          </>
        }
      >
        {viewingPost && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span className="admin-badge badge-olive">{viewingPost.filterKey}</span>
              <span className="admin-badge badge-neutral">{viewingPost.categoryLabel}</span>
              <span className="admin-badge badge-neutral">{viewingPost.dateLabel}</span>
              <span className="admin-badge badge-neutral">{viewingPost.readTime}</span>
              <span className="admin-badge badge-slate">BY {viewingPost.author}</span>
            </div>

            {viewingPost.featuredImage && (
              <div
                style={{
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  maxHeight: '220px',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={viewingPost.featuredImage}
                  alt={viewingPost.title}
                  style={{ width: '100%', height: '220px', objectFit: 'cover', display: 'block' }}
                />
              </div>
            )}

            <div
              style={{
                padding: '12px 14px',
                background: 'var(--bg-sand)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '4px',
                fontStyle: 'italic',
                fontSize: '0.96rem',
              }}
            >
              {viewingPost.excerpt}
            </div>

            {(() => {
              let parsedSections: BlogSection[] = [];
              try {
                const raw = JSON.parse(viewingPost.sectionsJson);
                if (Array.isArray(raw)) parsedSections = raw;
              } catch {
                parsedSections = [];
              }
              return parsedSections.map((sec, idx) => (
                <div
                  key={`${sec.heading}-${idx}`}
                  style={{
                    paddingBottom: '12px',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  {sec.heading && (
                    <h3
                      style={{
                        fontFamily: 'var(--font-agdasima)',
                        fontSize: '1.25rem',
                        fontWeight: 700,
                        marginBottom: '6px',
                      }}
                    >
                      {sec.heading}
                    </h3>
                  )}
                  <SafeRichContent html={sec.body} />
                </div>
              ));
            })()}
          </div>
        )}
      </AdminDialog>

      <AdminDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editingId ? 'EDIT BLOG ARTICLE' : 'CREATE BLOG ARTICLE'}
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
              form="blog-editor-form"
              className="admin-btn-primary"
              disabled={saving}
            >
              <Check size={14} /> {saving ? 'SAVING...' : 'Save Article'}
            </button>
          </>
        }
      >
        <form id="blog-editor-form" onSubmit={handleSave} className="admin-form">
          {error && <div className="admin-alert admin-alert-error">{error}</div>}

          <div className="admin-field">
            <label htmlFor="blog-title" className="admin-label">
              ARTICLE HEADLINE
            </label>
            <input
              id="blog-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="admin-input"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="blog-slug" className="admin-label">
                URL SLUG (AUTO IF EMPTY)
              </label>
              <input
                id="blog-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="invisible-cost-workflows"
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="blog-filter" className="admin-label">
                FILTER TAB
              </label>
              <select
                id="blog-filter"
                value={filterKey}
                onChange={(e) =>
                  setFilterKey(e.target.value as 'STRATEGY' | 'USE CASES' | 'TECHNICAL')
                }
                className="admin-select"
              >
                <option value="STRATEGY">STRATEGY</option>
                <option value="USE CASES">USE CASES</option>
                <option value="TECHNICAL">TECHNICAL</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="blog-cat-label" className="admin-label">
                BADGE LABEL
              </label>
              <input
                id="blog-cat-label"
                required
                value={categoryLabel}
                onChange={(e) => setCategoryLabel(e.target.value)}
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="blog-date" className="admin-label">
                DATE LABEL
              </label>
              <input
                id="blog-date"
                required
                value={dateLabel}
                onChange={(e) => setDateLabel(e.target.value)}
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="blog-read" className="admin-label">
                READ TIME
              </label>
              <input
                id="blog-read"
                required
                value={readTime}
                onChange={(e) => setReadTime(e.target.value)}
                className="admin-input"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="admin-field">
              <div className="admin-label-row">
                <label htmlFor="blog-author" className="admin-label">
                  AUTHOR
                </label>
                {currentUser && (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      className="admin-inline-link"
                      onClick={() =>
                        setAuthor(
                          currentUser.jobTitle
                            ? `${currentUser.fullName} · ${currentUser.jobTitle}`
                            : currentUser.fullName
                        )
                      }
                    >
                      Use My Profile
                    </button>
                    <button
                      type="button"
                      className="admin-inline-link"
                      onClick={() => setAuthor('PHOENNIXAI TEAM')}
                    >
                      Team Default
                    </button>
                  </div>
                )}
              </div>
              <input
                id="blog-author"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="blog-img" className="admin-label">
                COVER IMAGE PATH
              </label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  id="blog-img"
                  list="blog-image-presets"
                  value={featuredImage}
                  onChange={(e) => setFeaturedImage(e.target.value)}
                  className="admin-input"
                  style={{ flex: 1 }}
                />
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleCoverUpload}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  className="admin-btn-secondary"
                  disabled={uploadingCover}
                  onClick={() => coverInputRef.current?.click()}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  <Upload size={13} /> {uploadingCover ? 'Uploading...' : 'Upload'}
                </button>
              </div>
              <datalist id="blog-image-presets">
                {IMAGE_PRESETS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </datalist>
            </div>
          </div>

          <div className="admin-field">
            <label htmlFor="blog-excerpt" className="admin-label">
              EXCERPT
            </label>
            <textarea
              id="blog-excerpt"
              rows={2}
              required
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="admin-textarea"
            />
          </div>

          <div className="admin-field">
            <div className="admin-label-row">
              <span className="admin-label">ARTICLE SECTIONS ({sections.length})</span>
              <button
                type="button"
                className="admin-inline-link"
                onClick={() => setSections((prev) => [...prev, { heading: '', body: '' }])}
              >
                + Add Section
              </button>
            </div>

            {sections.map((sec, idx) => (
              <div
                key={idx}
                style={{
                  padding: '12px',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '4px',
                  background: 'var(--bg-sand)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    placeholder={`Section ${idx + 1} Heading (optional for intro copy)`}
                    value={sec.heading}
                    onChange={(e) =>
                      setSections((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, heading: e.target.value } : item))
                      )
                    }
                    className="admin-input"
                  />
                  {sections.length > 1 && (
                    <button
                      type="button"
                      className="admin-btn-danger"
                      onClick={() =>
                        setSections((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      Remove
                    </button>
                  )}
                </div>
                <RichTextEditor
                  id={`blog-sec-body-${idx}`}
                  label={`Section ${idx + 1} Body`}
                  value={sec.body}
                  placeholder="Write formatted article copy, or insert images and tables..."
                  minHeight="160px"
                  enableMediaTools
                  allowHtmlSource
                  onUploadImage={uploadBlogImage}
                  onChange={(html) =>
                    setSections((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, body: html } : item))
                    )
                  }
                />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span className="admin-label">Published on live site</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              <span className="admin-label">Feature as top hero article</span>
            </label>
          </div>
        </form>
      </AdminDialog>
    </div>
  );
}

