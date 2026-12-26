'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Plus, Pencil, Trash2, Check, Eye, Upload, ExternalLink } from 'lucide-react';
import AdminDialog from './AdminDialog';
import ConfirmDialog from './ConfirmDialog';
import TablePagination from './TablePagination';
import { useAdminToast } from './AdminToastProvider';
import { trackAdminView } from '@/lib/audit-client';
import { truncateText } from '@/lib/sanitize-html';
import {
  DEMO_CATALOG_CATEGORIES,
  type DemoCatalogCategory,
  type DemoSlideActionType,
} from '@/data/demoHub';

interface SlideRow {
  id: string;
  slug: string;
  eyebrow: string | null;
  title: string;
  description: string;
  ctaLabel: string;
  actionType: DemoSlideActionType;
  actionTarget: string | null;
  artworkSrc: string;
  artworkAlt: string;
  meshBgSrc: string | null;
  waveBgSrc: string | null;
  fullBleedArtwork: boolean;
  isPublished: boolean;
  sortOrder: number;
}

interface DemoItemRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  imageUrl: string | null;
  badge: string | null;
  badgeVariant: 'olive' | 'muted';
  categoriesJson: string;
  primaryLabel: string;
  primaryHref: string | null;
  primaryTopic: string | null;
  secondaryLabel: string | null;
  secondaryHref: string | null;
  secondaryTopic: string | null;
  isPublished: boolean;
  sortOrder: number;
}

function parseCategories(raw: string): DemoCatalogCategory[] {
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export default function DemoHubTab({
  onChanged,
  userRole,
}: {
  onChanged: () => void;
  userRole: string;
}) {
  const canEdit = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN' || userRole === 'EDITOR';
  const canDelete = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN';
  const toast = useAdminToast();
  const artworkInputRef = useRef<HTMLInputElement | null>(null);
  const itemImageInputRef = useRef<HTMLInputElement | null>(null);

  const [subTab, setSubTab] = useState<'slides' | 'items'>('slides');
  const [slides, setSlides] = useState<SlideRow[]>([]);
  const [items, setItems] = useState<DemoItemRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [slidePage, setSlidePage] = useState(1);
  const [slidePageSize, setSlidePageSize] = useState(10);
  const [itemPage, setItemPage] = useState(1);
  const [itemPageSize, setItemPageSize] = useState(10);

  // Slide dialog state
  const [slideDialogOpen, setSlideDialogOpen] = useState(false);
  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);
  const [viewingSlide, setViewingSlide] = useState<SlideRow | null>(null);
  const [slideEyebrow, setSlideEyebrow] = useState('');
  const [slideTitle, setSlideTitle] = useState('');
  const [slideDesc, setSlideDesc] = useState('');
  const [slideCtaLabel, setSlideCtaLabel] = useState('TRY A LIVE DEMO');
  const [slideActionType, setSlideActionType] = useState<DemoSlideActionType>('scroll');
  const [slideActionTarget, setSlideActionTarget] = useState('');
  const [slideArtworkSrc, setSlideArtworkSrc] = useState(
    '/0654a2d31bce8adfb4f2abac517e4483c8bec0c3.jpg'
  );
  const [slideArtworkAlt, setSlideArtworkAlt] = useState('');
  const [slideMeshBgSrc, setSlideMeshBgSrc] = useState(
    '/2e348da96e278565c1f6828554130d6e185ddbe3.png'
  );
  const [slideWaveBgSrc, setSlideWaveBgSrc] = useState(
    '/1d335c7860562e6c5119a93406279d00f1a72526.png'
  );
  const [slideFullBleed, setSlideFullBleed] = useState(false);
  const [slidePublished, setSlidePublished] = useState(true);
  const [slideOrder, setSlideOrder] = useState(1);
  const [uploadingArtwork, setUploadingArtwork] = useState(false);

  // Catalog item dialog state
  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [viewingItem, setViewingItem] = useState<DemoItemRow | null>(null);
  const [itemTitle, setItemTitle] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemImageUrl, setItemImageUrl] = useState('');
  const [uploadingItemImage, setUploadingItemImage] = useState(false);
  const [itemBadge, setItemBadge] = useState('');
  const [itemBadgeVariant, setItemBadgeVariant] = useState<'olive' | 'muted'>('olive');
  const [itemCategories, setItemCategories] = useState<DemoCatalogCategory[]>(['NEW RELEASES']);
  const [itemPrimaryLabel, setItemPrimaryLabel] = useState('EXPLORE NOW');
  const [itemPrimaryMode, setItemPrimaryMode] = useState<'connect' | 'href'>('connect');
  const [itemPrimaryHref, setItemPrimaryHref] = useState('');
  const [itemPrimaryTopic, setItemPrimaryTopic] = useState('');
  const [itemSecondaryLabel, setItemSecondaryLabel] = useState('');
  const [itemSecondaryMode, setItemSecondaryMode] = useState<'connect' | 'href'>('connect');
  const [itemSecondaryHref, setItemSecondaryHref] = useState('');
  const [itemSecondaryTopic, setItemSecondaryTopic] = useState('');
  const [itemPublished, setItemPublished] = useState(true);
  const [itemOrder, setItemOrder] = useState(1);

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: 'slide' | 'item';
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [slidesRes, itemsRes] = await Promise.all([
        fetch('/api/admin/demo-hub/slides'),
        fetch('/api/admin/demo-hub/items'),
      ]);
      const slidesData = await slidesRes.json().catch(() => null);
      const itemsData = await itemsRes.json().catch(() => null);

      if (slidesRes.ok) {
        setSlides(slidesData?.items || []);
      } else {
        toast.error(slidesData?.error || `Could not load sliders (HTTP ${slidesRes.status}).`);
      }

      if (itemsRes.ok) {
        setItems(itemsData?.items || []);
      } else {
        toast.error(itemsData?.error || `Could not load catalog items (HTTP ${itemsRes.status}).`);
      }
    } catch {
      toast.error('Network error loading Demo Hub data.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openCreateSlide = () => {
    setEditingSlideId(null);
    setSlideEyebrow('');
    setSlideTitle('');
    setSlideDesc('');
    setSlideCtaLabel('EXPLORE');
    setSlideActionType('connect');
    setSlideActionTarget('');
    setSlideArtworkSrc('/c0f90dfdd8bbe34b737fb6795023ec6e44370e6b.png');
    setSlideArtworkAlt('');
    setSlideMeshBgSrc('/2e348da96e278565c1f6828554130d6e185ddbe3.png');
    setSlideWaveBgSrc('/1d335c7860562e6c5119a93406279d00f1a72526.png');
    setSlideFullBleed(false);
    setSlidePublished(true);
    setSlideOrder(slides.length + 1);
    setError('');
    setSlideDialogOpen(true);
  };

  const openEditSlide = (s: SlideRow) => {
    setEditingSlideId(s.id);
    setSlideEyebrow(s.eyebrow || '');
    setSlideTitle(s.title);
    setSlideDesc(s.description);
    setSlideCtaLabel(s.ctaLabel);
    setSlideActionType(s.actionType);
    setSlideActionTarget(s.actionTarget || '');
    setSlideArtworkSrc(s.artworkSrc);
    setSlideArtworkAlt(s.artworkAlt);
    setSlideMeshBgSrc(s.meshBgSrc || '');
    setSlideWaveBgSrc(s.waveBgSrc || '');
    setSlideFullBleed(s.fullBleedArtwork);
    setSlidePublished(s.isPublished);
    setSlideOrder(s.sortOrder);
    setError('');
    setSlideDialogOpen(true);
  };

  const handleArtworkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingArtwork(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/demo-hub/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = data?.error || `Could not upload artwork (HTTP ${res.status}).`;
        setError(msg);
        toast.error(msg);
        return;
      }
      if (data?.url) {
        setSlideArtworkSrc(data.url);
        toast.success('Slider artwork uploaded. Save slide to publish.');
      }
    } catch {
      setError('Network error uploading artwork.');
    } finally {
      setUploadingArtwork(false);
      if (artworkInputRef.current) {
        artworkInputRef.current.value = '';
      }
    }
  };

  const handleSaveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await fetch(
        editingSlideId
          ? `/api/admin/demo-hub/slides/${editingSlideId}`
          : '/api/admin/demo-hub/slides',
        {
          method: editingSlideId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eyebrow: slideEyebrow.trim() || null,
            title: slideTitle,
            description: slideDesc,
            ctaLabel: slideCtaLabel,
            actionType: slideActionType,
            actionTarget: slideActionTarget.trim() || null,
            artworkSrc: slideArtworkSrc,
            artworkAlt: slideArtworkAlt.trim() || slideTitle,
            meshBgSrc: slideFullBleed ? null : slideMeshBgSrc.trim() || null,
            waveBgSrc: slideFullBleed ? null : slideWaveBgSrc.trim() || null,
            fullBleedArtwork: slideFullBleed,
            isPublished: slidePublished,
            sortOrder: Number(slideOrder) || 0,
          }),
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || `Could not save slider (HTTP ${res.status}).`);
        return;
      }
      setSlideDialogOpen(false);
      toast.success(
        editingSlideId ? `Updated slider "${slideTitle}".` : `Created slider "${slideTitle}".`
      );
      await loadData();
      onChanged();
    } catch {
      setError('Network error saving Demo Hub slider.');
    } finally {
      setSaving(false);
    }
  };

  const openCreateItem = () => {
    setEditingItemId(null);
    setItemTitle('');
    setItemDesc('');
    setItemImageUrl('');
    setItemBadge('');
    setItemBadgeVariant('olive');
    setItemCategories(['NEW RELEASES']);
    setItemPrimaryLabel('EXPLORE NOW');
    setItemPrimaryMode('connect');
    setItemPrimaryHref('');
    setItemPrimaryTopic('');
    setItemSecondaryLabel('');
    setItemSecondaryMode('connect');
    setItemSecondaryHref('');
    setItemSecondaryTopic('');
    setItemPublished(true);
    setItemOrder(items.length + 1);
    setError('');
    setItemDialogOpen(true);
  };

  const openEditItem = (item: DemoItemRow) => {
    setEditingItemId(item.id);
    setItemTitle(item.title);
    setItemDesc(item.description);
    setItemImageUrl(item.imageUrl || '');
    setItemBadge(item.badge || '');
    setItemBadgeVariant(item.badgeVariant === 'muted' ? 'muted' : 'olive');
    const cats = parseCategories(item.categoriesJson);
    setItemCategories(cats.length > 0 ? cats : ['NEW RELEASES']);
    setItemPrimaryLabel(item.primaryLabel);
    setItemPrimaryMode(item.primaryHref ? 'href' : 'connect');
    setItemPrimaryHref(item.primaryHref || '');
    setItemPrimaryTopic(item.primaryTopic || '');
    setItemSecondaryLabel(item.secondaryLabel || '');
    setItemSecondaryMode(item.secondaryHref ? 'href' : 'connect');
    setItemSecondaryHref(item.secondaryHref || '');
    setItemSecondaryTopic(item.secondaryTopic || '');
    setItemPublished(item.isPublished);
    setItemOrder(item.sortOrder);
    setError('');
    setItemDialogOpen(true);
  };

  const handleItemImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingItemImage(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/demo-hub/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = data?.error || `Could not upload product image (HTTP ${res.status}).`;
        setError(msg);
        toast.error(msg);
        return;
      }
      if (data?.url) {
        setItemImageUrl(data.url);
        toast.success('Product image uploaded. Save product to publish.');
      }
    } catch {
      setError('Network error uploading product image.');
    } finally {
      setUploadingItemImage(false);
      if (itemImageInputRef.current) {
        itemImageInputRef.current.value = '';
      }
    }
  };

  const toggleCategory = (cat: DemoCatalogCategory) => {
    setItemCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (itemCategories.length === 0) {
      setError('Select at least one category.');
      return;
    }
    setSaving(true);
    try {
      const hasSecondary = Boolean(itemSecondaryLabel.trim());
      const res = await fetch(
        editingItemId
          ? `/api/admin/demo-hub/items/${editingItemId}`
          : '/api/admin/demo-hub/items',
        {
          method: editingItemId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: itemTitle,
            description: itemDesc,
            imageUrl: itemImageUrl.trim() || null,
            badge: itemBadge.trim() || null,
            badgeVariant: itemBadgeVariant,
            categories: itemCategories,
            primaryLabel: itemPrimaryLabel,
            primaryHref: itemPrimaryMode === 'href' ? itemPrimaryHref.trim() || null : null,
            primaryTopic:
              itemPrimaryMode === 'connect' ? itemPrimaryTopic.trim() || itemTitle : null,
            secondaryLabel: hasSecondary ? itemSecondaryLabel.trim() : null,
            secondaryHref:
              hasSecondary && itemSecondaryMode === 'href'
                ? itemSecondaryHref.trim() || null
                : null,
            secondaryTopic:
              hasSecondary && itemSecondaryMode === 'connect'
                ? itemSecondaryTopic.trim() || itemTitle
                : null,
            isPublished: itemPublished,
            sortOrder: Number(itemOrder) || 0,
          }),
        }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || `Could not save product (HTTP ${res.status}).`);
        return;
      }
      setItemDialogOpen(false);
      toast.success(
        editingItemId ? `Updated "${itemTitle}" on /demo-hub.` : `Added "${itemTitle}" to /demo-hub.`
      );
      await loadData();
      onChanged();
    } catch {
      setError('Network error saving Demo Hub product.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const endpoint =
        deleteTarget.kind === 'slide'
          ? `/api/admin/demo-hub/slides/${deleteTarget.id}`
          : `/api/admin/demo-hub/items/${deleteTarget.id}`;
      const res = await fetch(endpoint, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        toast.error(data?.error || 'Could not remove record.');
        return;
      }
      toast.info(`Moved "${deleteTarget.label}" to Deleted Records.`);
      setDeleteTarget(null);
      await loadData();
      onChanged();
    } finally {
      setDeleting(false);
    }
  };

  const slidePageItems = slides.slice(
    (slidePage - 1) * slidePageSize,
    slidePage * slidePageSize
  );
  const itemPageItems = items.slice(
    (itemPage - 1) * itemPageSize,
    itemPage * itemPageSize
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Sub-navigation bar */}
      <div
        className="admin-card"
        style={{
          padding: '12px 16px',
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={subTab === 'slides' ? 'admin-btn-primary' : 'admin-btn-secondary'}
            onClick={() => setSubTab('slides')}
          >
            Hero Sliders ({slides.length})
          </button>
          <button
            type="button"
            className={subTab === 'items' ? 'admin-btn-primary' : 'admin-btn-secondary'}
            onClick={() => setSubTab('items')}
          >
            Catalog Products ({items.length})
          </button>
        </div>

        <a
          href="/demo-hub"
          target="_blank"
          rel="noopener noreferrer"
          className="admin-btn-secondary"
          style={{ textDecoration: 'none' }}
        >
          View /demo-hub <ExternalLink size={13} />
        </a>
      </div>

      {subTab === 'slides' ? (
        <section className="admin-card">
          <div className="admin-card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 className="admin-card-title">DEMO HUB HERO SLIDERS</h2>
              <span className="admin-badge badge-olive">{slides.length} SLIDES</span>
            </div>
            {canEdit && (
              <button type="button" onClick={openCreateSlide} className="admin-btn-primary">
                <Plus size={14} /> Add Slider
              </button>
            )}
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Slide</th>
                  <th>CTA &amp; Action</th>
                  <th>Layout</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} style={{ color: 'var(--admin-text-muted)' }}>
                      Loading Demo Hub sliders...
                    </td>
                  </tr>
                ) : slides.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ color: 'var(--admin-text-muted)' }}>
                      No Demo Hub sliders configured.
                    </td>
                  </tr>
                ) : (
                  slidePageItems.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <span className="admin-badge badge-neutral">#{s.sortOrder}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={s.artworkSrc}
                            alt={s.title}
                            style={{
                              width: '56px',
                              height: '38px',
                              borderRadius: '5px',
                              objectFit: 'cover',
                              background: '#172a2f',
                              border: '1px solid var(--admin-border)',
                              flexShrink: 0,
                            }}
                          />
                          <div>
                            {s.eyebrow && (
                              <div
                                style={{
                                  fontFamily: "'Fira Code', var(--font-mono)",
                                  fontSize: '0.66rem',
                                  color: 'var(--primary-olive)',
                                  fontWeight: 700,
                                }}
                              >
                                {s.eyebrow}
                              </div>
                            )}
                            <div style={{ fontWeight: 700, color: 'var(--admin-text)' }} title={s.title}>
                              {truncateText(s.title, 44)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{s.ctaLabel}</div>
                        <div
                          style={{
                            fontFamily: "'Fira Code', var(--font-mono)",
                            fontSize: '0.68rem',
                            color: 'var(--admin-text-muted)',
                          }}
                        >
                          {s.actionType}
                          {s.actionTarget ? ` → ${s.actionTarget}` : ''}
                        </div>
                      </td>
                      <td>
                        <span className="admin-badge badge-slate">
                          {s.fullBleedArtwork ? 'Full-Bleed' : 'Floating Artwork'}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`admin-badge ${
                            s.isPublished ? 'badge-success' : 'badge-neutral'
                          }`}
                        >
                          {s.isPublished ? 'PUBLISHED' : 'HIDDEN'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="admin-btn-secondary"
                            style={{ padding: '5px 10px' }}
                            onClick={() => {
                              setViewingSlide(s);
                              void trackAdminView({
                                kind: 'RECORD_VIEWED',
                                pageKey: 'demo-hub',
                                subSection: 'Demo Slider',
                                resourceTitle: s.title,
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
                              onClick={() => openEditSlide(s)}
                            >
                              <Pencil size={13} /> Edit
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              className="admin-btn-danger"
                              onClick={() =>
                                setDeleteTarget({ kind: 'slide', id: s.id, label: s.title })
                              }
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
            page={slidePage}
            pageSize={slidePageSize}
            totalCount={slides.length}
            onPageChange={setSlidePage}
            onPageSizeChange={(next) => {
              setSlidePageSize(next);
              setSlidePage(1);
            }}
            itemLabel="slides"
          />
        </section>
      ) : (
        <section className="admin-card">
          <div className="admin-card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 className="admin-card-title">DEMO HUB CATALOG PRODUCTS</h2>
              <span className="admin-badge badge-olive">{items.length} PRODUCTS</span>
            </div>
            {canEdit && (
              <button type="button" onClick={openCreateItem} className="admin-btn-primary">
                <Plus size={14} /> Add Product
              </button>
            )}
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Product</th>
                  <th>Categories</th>
                  <th>Actions</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Manage</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} style={{ color: 'var(--admin-text-muted)' }}>
                      Loading Demo Hub products...
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ color: 'var(--admin-text-muted)' }}>
                      No Demo Hub products configured.
                    </td>
                  </tr>
                ) : (
                  itemPageItems.map((item) => {
                    const cats = parseCategories(item.categoriesJson);
                    return (
                      <tr key={item.id}>
                        <td>
                          <span className="admin-badge badge-neutral">#{item.sortOrder}</span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--admin-text)' }} title={item.title}>
                            {truncateText(item.title, 48)}
                          </div>
                          {item.badge && (
                            <span
                              className={`admin-badge ${
                                item.badgeVariant === 'olive' ? 'badge-olive' : 'badge-neutral'
                              }`}
                              style={{ marginTop: '4px' }}
                            >
                              {item.badge}
                            </span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                            {cats.map((c) => (
                              <span key={c} className="admin-badge badge-slate">
                                {c}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td style={{ fontSize: '0.84rem', color: 'var(--admin-text-muted)' }}>
                          <div>1: {item.primaryLabel}</div>
                          {item.secondaryLabel && <div>2: {item.secondaryLabel}</div>}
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
                                  pageKey: 'demo-hub',
                                  subSection: 'Demo Product',
                                  resourceTitle: item.title,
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
                                onClick={() => openEditItem(item)}
                              >
                                <Pencil size={13} /> Edit
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                className="admin-btn-danger"
                                onClick={() =>
                                  setDeleteTarget({
                                    kind: 'item',
                                    id: item.id,
                                    label: item.title,
                                  })
                                }
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <TablePagination
            page={itemPage}
            pageSize={itemPageSize}
            totalCount={items.length}
            onPageChange={setItemPage}
            onPageSizeChange={(next) => {
              setItemPageSize(next);
              setItemPage(1);
            }}
            itemLabel="products"
          />
        </section>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.kind === 'slide' ? 'DELETE DEMO SLIDER' : 'DELETE DEMO PRODUCT'}
        confirmLabel="Move to Trash"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        message={
          deleteTarget ? (
            <p style={{ margin: 0 }}>
              Move <strong>{deleteTarget.label}</strong> to the deleted records bin? It will no
              longer appear on <code>/demo-hub</code> until restored.
            </p>
          ) : null
        }
      />

      {/* Slide View Dialog */}
      <AdminDialog
        open={Boolean(viewingSlide)}
        onClose={() => setViewingSlide(null)}
        title={viewingSlide ? `SLIDER — ${viewingSlide.title.toUpperCase()}` : ''}
        maxWidth="660px"
        footer={
          <>
            {canEdit && viewingSlide && (
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => {
                  const target = viewingSlide;
                  setViewingSlide(null);
                  openEditSlide(target);
                }}
              >
                <Pencil size={14} /> Edit Slider
              </button>
            )}
            <button
              type="button"
              className="admin-btn-primary"
              onClick={() => setViewingSlide(null)}
            >
              Close
            </button>
          </>
        }
      >
        {viewingSlide && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={viewingSlide.artworkSrc}
              alt={viewingSlide.artworkAlt}
              style={{
                width: '100%',
                maxHeight: '220px',
                objectFit: 'cover',
                borderRadius: '6px',
                background: '#172a2f',
                border: '1px solid var(--admin-border)',
              }}
            />
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {viewingSlide.eyebrow && (
                <span className="admin-badge badge-olive">{viewingSlide.eyebrow}</span>
              )}
              <span className="admin-badge badge-slate">
                {viewingSlide.fullBleedArtwork ? 'Full-Bleed Artwork' : 'Floating Artwork'}
              </span>
              <span
                className={`admin-badge ${
                  viewingSlide.isPublished ? 'badge-success' : 'badge-neutral'
                }`}
              >
                {viewingSlide.isPublished ? 'PUBLISHED' : 'HIDDEN'}
              </span>
            </div>
            <p style={{ margin: 0, lineHeight: 1.55, color: 'var(--admin-text)' }}>
              {viewingSlide.description}
            </p>
            <div
              style={{
                fontFamily: "'Fira Code', var(--font-mono)",
                fontSize: '0.76rem',
                color: 'var(--admin-text-muted)',
              }}
            >
              CTA: <strong>{viewingSlide.ctaLabel}</strong> · Action:{' '}
              <strong>{viewingSlide.actionType}</strong>
              {viewingSlide.actionTarget ? ` (${viewingSlide.actionTarget})` : ''}
            </div>
          </div>
        )}
      </AdminDialog>

      {/* Catalog Product View Dialog */}
      <AdminDialog
        open={Boolean(viewingItem)}
        onClose={() => setViewingItem(null)}
        title={viewingItem ? `PRODUCT — ${viewingItem.title.toUpperCase()}` : ''}
        maxWidth="620px"
        footer={
          <>
            {canEdit && viewingItem && (
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => {
                  const target = viewingItem;
                  setViewingItem(null);
                  openEditItem(target);
                }}
              >
                <Pencil size={14} /> Edit Product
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {viewingItem.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={viewingItem.imageUrl}
                alt={viewingItem.title}
                style={{
                  width: '100%',
                  maxHeight: '180px',
                  objectFit: 'cover',
                  borderRadius: '8px',
                  background: '#ebece7',
                  border: '1px solid var(--admin-border)',
                }}
              />
            )}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {viewingItem.badge && (
                <span
                  className={`admin-badge ${
                    viewingItem.badgeVariant === 'olive' ? 'badge-olive' : 'badge-neutral'
                  }`}
                >
                  {viewingItem.badge}
                </span>
              )}
              {parseCategories(viewingItem.categoriesJson).map((c) => (
                <span key={c} className="admin-badge badge-slate">
                  {c}
                </span>
              ))}
            </div>
            <p style={{ margin: 0, lineHeight: 1.55, color: 'var(--admin-text)' }}>
              {viewingItem.description}
            </p>
            <div style={{ fontSize: '0.88rem', color: 'var(--admin-text-muted)' }}>
              <div>
                <strong>Primary Button:</strong> {viewingItem.primaryLabel} (
                {viewingItem.primaryHref
                  ? `Link: ${viewingItem.primaryHref}`
                  : `Connect modal: ${viewingItem.primaryTopic || viewingItem.title}`}
                )
              </div>
              {viewingItem.secondaryLabel && (
                <div>
                  <strong>Secondary Button:</strong> {viewingItem.secondaryLabel} (
                  {viewingItem.secondaryHref
                    ? `Link: ${viewingItem.secondaryHref}`
                    : `Connect modal: ${viewingItem.secondaryTopic || viewingItem.title}`}
                  )
                </div>
              )}
            </div>
          </div>
        )}
      </AdminDialog>

      {/* Create / Edit Slide Dialog */}
      <AdminDialog
        open={slideDialogOpen}
        onClose={() => setSlideDialogOpen(false)}
        title={editingSlideId ? 'EDIT HERO SLIDER' : 'ADD HERO SLIDER'}
        maxWidth="700px"
        footer={
          <>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => setSlideDialogOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="demo-slide-form"
              className="admin-btn-primary"
              disabled={saving || uploadingArtwork}
            >
              <Check size={14} /> {saving ? 'SAVING...' : 'Save Slider'}
            </button>
          </>
        }
      >
        <form id="demo-slide-form" onSubmit={handleSaveSlide} className="admin-form">
          {error && <div className="admin-alert admin-alert-error">{error}</div>}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 120px', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="slide-title" className="admin-label">
                SLIDE TITLE
              </label>
              <input
                id="slide-title"
                required
                value={slideTitle}
                onChange={(e) => setSlideTitle(e.target.value)}
                placeholder="e.g. Kaizen OS"
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="slide-eyebrow" className="admin-label">
                EYEBROW (OPTIONAL)
              </label>
              <input
                id="slide-eyebrow"
                value={slideEyebrow}
                onChange={(e) => setSlideEyebrow(e.target.value)}
                placeholder="e.g. NEW RELEASE"
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="slide-order" className="admin-label">
                ORDER
              </label>
              <input
                id="slide-order"
                type="number"
                min={0}
                max={9999}
                value={slideOrder}
                onChange={(e) => setSlideOrder(Number(e.target.value))}
                className="admin-input"
              />
            </div>
          </div>

          <div className="admin-field">
            <label htmlFor="slide-desc" className="admin-label">
              DESCRIPTION
            </label>
            <textarea
              id="slide-desc"
              required
              rows={2}
              value={slideDesc}
              onChange={(e) => setSlideDesc(e.target.value)}
              className="admin-textarea"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="slide-cta" className="admin-label">
                CTA BUTTON LABEL
              </label>
              <input
                id="slide-cta"
                required
                value={slideCtaLabel}
                onChange={(e) => setSlideCtaLabel(e.target.value)}
                placeholder="TRY A LIVE DEMO"
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="slide-action-type" className="admin-label">
                CTA ACTION TYPE
              </label>
              <select
                id="slide-action-type"
                value={slideActionType}
                onChange={(e) => setSlideActionType(e.target.value as DemoSlideActionType)}
                className="admin-select"
              >
                <option value="scroll">Scroll to Catalog</option>
                <option value="connect">Open Connect Modal</option>
                <option value="filter-research">Filter Research &amp; Scroll</option>
                <option value="link">Navigate to URL / Path</option>
              </select>
            </div>

            <div className="admin-field">
              <label htmlFor="slide-action-target" className="admin-label">
                TARGET (TOPIC OR URL)
              </label>
              <input
                id="slide-action-target"
                value={slideActionTarget}
                onChange={(e) => setSlideActionTarget(e.target.value)}
                placeholder={slideActionType === 'link' ? '/services' : 'Optional topic'}
                className="admin-input"
              />
            </div>
          </div>

          <div className="admin-field">
            <label htmlFor="slide-artwork-src" className="admin-label">
              ARTWORK IMAGE (UPLOAD OR ASSET PATH / URL)
            </label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              {slideArtworkSrc && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={slideArtworkSrc}
                  alt="Artwork preview"
                  style={{
                    width: '64px',
                    height: '44px',
                    borderRadius: '5px',
                    objectFit: 'cover',
                    background: '#172a2f',
                    border: '1px solid var(--admin-border)',
                    flexShrink: 0,
                  }}
                />
              )}
              <input
                id="slide-artwork-src"
                required
                value={slideArtworkSrc}
                onChange={(e) => setSlideArtworkSrc(e.target.value)}
                className="admin-input"
                style={{ flex: 1, minWidth: '200px' }}
              />
              <input
                ref={artworkInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleArtworkUpload}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="admin-btn-secondary"
                disabled={uploadingArtwork}
                onClick={() => artworkInputRef.current?.click()}
              >
                <Upload size={13} /> {uploadingArtwork ? 'Uploading...' : 'Upload Image'}
              </button>
            </div>
          </div>

          <div className="admin-field">
            <label htmlFor="slide-artwork-alt" className="admin-label">
              ARTWORK ALT TEXT
            </label>
            <input
              id="slide-artwork-alt"
              value={slideArtworkAlt}
              onChange={(e) => setSlideArtworkAlt(e.target.value)}
              placeholder="Describe the slide artwork for screen readers"
              className="admin-input"
            />
          </div>

          {!slideFullBleed && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="admin-field">
                <label htmlFor="slide-mesh-bg" className="admin-label">
                  MESH BACKGROUND (OPTIONAL)
                </label>
                <input
                  id="slide-mesh-bg"
                  value={slideMeshBgSrc}
                  onChange={(e) => setSlideMeshBgSrc(e.target.value)}
                  className="admin-input"
                />
              </div>

              <div className="admin-field">
                <label htmlFor="slide-wave-bg" className="admin-label">
                  WAVE BACKGROUND (OPTIONAL)
                </label>
                <input
                  id="slide-wave-bg"
                  value={slideWaveBgSrc}
                  onChange={(e) => setSlideWaveBgSrc(e.target.value)}
                  className="admin-input"
                />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={slideFullBleed}
                onChange={(e) => setSlideFullBleed(e.target.checked)}
              />
              <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Full-bleed artwork mode</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={slidePublished}
                onChange={(e) => setSlidePublished(e.target.checked)}
              />
              <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                Published on /demo-hub carousel
              </span>
            </label>
          </div>
        </form>
      </AdminDialog>

      {/* Create / Edit Catalog Product Dialog */}
      <AdminDialog
        open={itemDialogOpen}
        onClose={() => setItemDialogOpen(false)}
        title={editingItemId ? 'EDIT DEMO PRODUCT' : 'ADD DEMO PRODUCT'}
        maxWidth="700px"
        footer={
          <>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => setItemDialogOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="demo-item-form"
              className="admin-btn-primary"
              disabled={saving || uploadingItemImage}
            >
              <Check size={14} /> {saving ? 'SAVING...' : 'Save Product'}
            </button>
          </>
        }
      >
        <form id="demo-item-form" onSubmit={handleSaveItem} className="admin-form">
          {error && <div className="admin-alert admin-alert-error">{error}</div>}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="item-title" className="admin-label">
                PRODUCT TITLE
              </label>
              <input
                id="item-title"
                required
                value={itemTitle}
                onChange={(e) => setItemTitle(e.target.value)}
                placeholder="e.g. Kaizen OS"
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="item-order" className="admin-label">
                ORDER
              </label>
              <input
                id="item-order"
                type="number"
                min={0}
                max={9999}
                value={itemOrder}
                onChange={(e) => setItemOrder(Number(e.target.value))}
                className="admin-input"
              />
            </div>
          </div>

          <div className="admin-field">
            <label htmlFor="item-desc" className="admin-label">
              DESCRIPTION
            </label>
            <textarea
              id="item-desc"
              required
              rows={2}
              value={itemDesc}
              onChange={(e) => setItemDesc(e.target.value)}
              className="admin-textarea"
            />
          </div>

          <div className="admin-field">
            <label htmlFor="item-image-url" className="admin-label">
              PRODUCT IMAGE (OPTIONAL — UPLOAD OR ASSET PATH / URL)
            </label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              {itemImageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={itemImageUrl}
                  alt="Product preview"
                  style={{
                    width: '64px',
                    height: '44px',
                    borderRadius: '5px',
                    objectFit: 'cover',
                    background: '#ebece7',
                    border: '1px solid var(--admin-border)',
                    flexShrink: 0,
                  }}
                />
              )}
              <input
                id="item-image-url"
                value={itemImageUrl}
                onChange={(e) => setItemImageUrl(e.target.value)}
                placeholder="/api/uploads/demo-hub/... or /assets/... or https://..."
                className="admin-input"
                style={{ flex: 1, minWidth: '200px' }}
              />
              <input
                ref={itemImageInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleItemImageUpload}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="admin-btn-secondary"
                disabled={uploadingItemImage}
                onClick={() => itemImageInputRef.current?.click()}
              >
                <Upload size={13} /> {uploadingItemImage ? 'Uploading...' : 'Upload Image'}
              </button>
              {itemImageUrl && (
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => setItemImageUrl('')}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 180px', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="item-badge" className="admin-label">
                BADGE LABEL (OPTIONAL)
              </label>
              <input
                id="item-badge"
                value={itemBadge}
                onChange={(e) => setItemBadge(e.target.value)}
                placeholder="e.g. NEW RELEASE or COMING SOON"
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="item-badge-variant" className="admin-label">
                BADGE STYLE
              </label>
              <select
                id="item-badge-variant"
                value={itemBadgeVariant}
                onChange={(e) => setItemBadgeVariant(e.target.value as 'olive' | 'muted')}
                className="admin-select"
              >
                <option value="olive">Olive Highlight</option>
                <option value="muted">Muted Neutral</option>
              </select>
            </div>
          </div>

          <div className="admin-field">
            <span className="admin-label">FILTER CATEGORIES</span>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', paddingTop: '4px' }}>
              {DEMO_CATALOG_CATEGORIES.map((cat) => (
                <label
                  key={cat}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
                >
                  <input
                    type="checkbox"
                    checked={itemCategories.includes(cat)}
                    onChange={() => toggleCategory(cat)}
                  />
                  <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{cat}</span>
                </label>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 150px 1fr', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="item-p-label" className="admin-label">
                PRIMARY CTA LABEL
              </label>
              <input
                id="item-p-label"
                required
                value={itemPrimaryLabel}
                onChange={(e) => setItemPrimaryLabel(e.target.value)}
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="item-p-mode" className="admin-label">
                ACTION
              </label>
              <select
                id="item-p-mode"
                value={itemPrimaryMode}
                onChange={(e) => setItemPrimaryMode(e.target.value as 'connect' | 'href')}
                className="admin-select"
              >
                <option value="connect">Connect Modal</option>
                <option value="href">Route / Link</option>
              </select>
            </div>

            <div className="admin-field">
              <label htmlFor="item-p-val" className="admin-label">
                {itemPrimaryMode === 'href' ? 'TARGET PATH / URL' : 'CONNECT TOPIC'}
              </label>
              <input
                id="item-p-val"
                value={itemPrimaryMode === 'href' ? itemPrimaryHref : itemPrimaryTopic}
                onChange={(e) =>
                  itemPrimaryMode === 'href'
                    ? setItemPrimaryHref(e.target.value)
                    : setItemPrimaryTopic(e.target.value)
                }
                placeholder={
                  itemPrimaryMode === 'href' ? '/solutions-hub/ai-customer-helpdesk' : 'Optional topic'
                }
                className="admin-input"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 150px 1fr', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="item-s-label" className="admin-label">
                SECONDARY CTA (OPTIONAL)
              </label>
              <input
                id="item-s-label"
                value={itemSecondaryLabel}
                onChange={(e) => setItemSecondaryLabel(e.target.value)}
                placeholder="Leave blank for single button"
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="item-s-mode" className="admin-label">
                ACTION
              </label>
              <select
                id="item-s-mode"
                value={itemSecondaryMode}
                onChange={(e) => setItemSecondaryMode(e.target.value as 'connect' | 'href')}
                className="admin-select"
              >
                <option value="connect">Connect Modal</option>
                <option value="href">Route / Link</option>
              </select>
            </div>

            <div className="admin-field">
              <label htmlFor="item-s-val" className="admin-label">
                {itemSecondaryMode === 'href' ? 'TARGET PATH / URL' : 'CONNECT TOPIC'}
              </label>
              <input
                id="item-s-val"
                value={itemSecondaryMode === 'href' ? itemSecondaryHref : itemSecondaryTopic}
                onChange={(e) =>
                  itemSecondaryMode === 'href'
                    ? setItemSecondaryHref(e.target.value)
                    : setItemSecondaryTopic(e.target.value)
                }
                placeholder={itemSecondaryMode === 'href' ? '/partners' : 'Optional topic'}
                className="admin-input"
              />
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={itemPublished}
              onChange={(e) => setItemPublished(e.target.checked)}
            />
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
              Published on public /demo-hub page
            </span>
          </label>
        </form>
      </AdminDialog>
    </div>
  );
}
