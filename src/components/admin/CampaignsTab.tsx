'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Send,
  Mail,
  Pencil,
  Trash2,
  Check,
  UserPlus,
  Eye,
} from 'lucide-react';
import AdminDialog from './AdminDialog';
import ConfirmDialog from './ConfirmDialog';
import RichTextEditor from './RichTextEditor';
import TablePagination from './TablePagination';
import { useAdminToast } from './AdminToastProvider';
import { trackAdminView } from '@/lib/audit-client';
import { buildCampaignEmailHtml } from '@/lib/campaign-template';
import { sanitizeEmailHtml, stripHtmlToText, truncateText } from '@/lib/sanitize-html';
import { DEFAULT_SITE_SETTINGS } from '@/lib/site-settings';

interface CampaignRow {
  id: string;
  subject: string;
  previewText: string | null;
  bodyText: string;
  ctaLabel: string | null;
  ctaUrl: string | null;
  status: 'DRAFT' | 'SENT' | 'PARTIAL_FAILED';
  recipientCount: number;
  sentCount: number;
  failedCount: number;
  createdBy: string;
  sentBy: string | null;
  sentAt: string | null;
  createdAt: string;
}

interface SubscriberRow {
  id: string;
  referenceCode: string;
  email: string | null;
  status: string;
  sourcePage: string;
  createdAt: string;
}

export default function CampaignsTab({
  userRole,
  currentUserEmail,
  onChanged,
}: {
  userRole: string;
  currentUserEmail: string;
  onChanged: () => void;
}) {
  const canEdit = userRole !== 'VIEWER';
  const canBroadcastAndDelete = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN';
  const toast = useAdminToast();

  const [subTab, setSubTab] = useState<'campaigns' | 'subscribers'>('subscribers');
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRow[]>([]);
  const [activeSubscriberCount, setActiveSubscriberCount] = useState(0);
  const [deliveryMode, setDeliveryMode] = useState<'resend' | 'console_fallback'>('console_fallback');
  const [footerEmail, setFooterEmail] = useState(DEFAULT_SITE_SETTINGS.contactEmail);
  const [footerAddress, setFooterAddress] = useState(DEFAULT_SITE_SETTINGS.registeredAddress);
  const [loading, setLoading] = useState(true);
  const [campPage, setCampPage] = useState(1);
  const [campPageSize, setCampPageSize] = useState(10);
  const [subPage, setSubPage] = useState(1);
  const [subPageSize, setSubPageSize] = useState(10);
  const [deleteCampaignTarget, setDeleteCampaignTarget] = useState<CampaignRow | null>(null);
  const [deleteSubTarget, setDeleteSubTarget] = useState<SubscriberRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Compose / Edit Dialog
  const [editorOpen, setEditorOpen] = useState(false);
  const [composerTab, setComposerTab] = useState<'compose' | 'preview'>('compose');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [subject, setSubject] = useState('');
  const [previewText, setPreviewText] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [ctaLabel, setCtaLabel] = useState('');
  const [ctaUrl, setCtaUrl] = useState('');
  const [editorError, setEditorError] = useState('');
  const [saving, setSaving] = useState(false);

  // Broadcast / Inspect Dialog
  const [broadcastTarget, setBroadcastTarget] = useState<CampaignRow | null>(null);
  const [inspectTarget, setInspectTarget] = useState<CampaignRow | null>(null);
  const [sendingId, setSendingId] = useState<string | null>(null);

  // Add Subscriber Dialog
  const [subDialogOpen, setSubDialogOpen] = useState(false);
  const [newSubEmail, setNewSubEmail] = useState('');
  const [subError, setSubError] = useState('');

  const loadCampaigns = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/campaigns');
      if (res.ok) {
        const data = await res.json();
        setCampaigns(data.campaigns || []);
        setSubscribers(data.subscribers || []);
        setActiveSubscriberCount(data.activeSubscriberCount ?? 0);
        setDeliveryMode(data.deliveryMode || 'console_fallback');
        if (data.footerEmail) setFooterEmail(data.footerEmail);
        if (data.footerAddress) setFooterAddress(data.footerAddress);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCampaigns();
  }, [loadCampaigns]);

  const openCreate = () => {
    setEditingId(null);
    setComposerTab('compose');
    setSubject('');
    setPreviewText('');
    setBodyText('');
    setCtaLabel('Read Latest Insights');
    setCtaUrl('https://phoennixai.com/blog');
    setEditorError('');
    setEditorOpen(true);
  };

  const openEdit = (c: CampaignRow) => {
    setEditingId(c.id);
    setComposerTab('compose');
    setSubject(c.subject);
    setPreviewText(c.previewText || '');
    setBodyText(c.bodyText);
    setCtaLabel(c.ctaLabel || '');
    setCtaUrl(c.ctaUrl || '');
    setEditorError('');
    setEditorOpen(true);
  };

  const handleSaveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditorError('');

    const sanitizedBody = sanitizeEmailHtml(bodyText);
    if (stripHtmlToText(sanitizedBody).length < 5 && !/<img\b/i.test(sanitizedBody)) {
      setEditorError('Campaign message body must contain at least 5 characters or an image.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(
        editingId ? `/api/admin/campaigns/${editingId}` : '/api/admin/campaigns',
        {
          method: editingId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subject,
            previewText,
            bodyText: sanitizedBody,
            ctaLabel,
            ctaUrl,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setEditorError(data.error || 'Could not save campaign.');
        return;
      }
      setEditorOpen(false);
      toast.success(`Saved draft campaign "${data.campaign.subject}".`);
      await loadCampaigns();
      onChanged();
    } catch {
      setEditorError('Network error saving campaign.');
    } finally {
      setSaving(false);
    }
  };

  const handleSendTest = async (c: CampaignRow) => {
    setSendingId(c.id);
    try {
      const res = await fetch(`/api/admin/campaigns/${c.id}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testOnly: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Could not dispatch test email.');
        return;
      }
      toast.success(
        `Test dispatch sent to ${data.recipient} (${data.mode === 'resend' ? 'via Resend' : 'dev console fallback'}).`
      );
    } catch {
      toast.error('Network error dispatching test email.');
    } finally {
      setSendingId(null);
    }
  };

  const handleBroadcastConfirm = async () => {
    if (!broadcastTarget) return;
    setSendingId(broadcastTarget.id);
    try {
      const res = await fetch(`/api/admin/campaigns/${broadcastTarget.id}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testOnly: false }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBroadcastTarget(null);
        toast.error(data.error || 'Broadcast failed.');
        return;
      }
      setBroadcastTarget(null);
      toast.success(
        `Campaign dispatched to ${data.campaign.sentCount}/${data.campaign.recipientCount} subscriber(s) (${data.mode === 'resend' ? 'Resend' : 'dev console fallback'}).`
      );
      await loadCampaigns();
      onChanged();
    } catch {
      setBroadcastTarget(null);
      toast.error('Network error sending broadcast.');
    } finally {
      setSendingId(null);
    }
  };

  const confirmDeleteCampaign = async () => {
    if (!deleteCampaignTarget) return;
    const deletedSubject = deleteCampaignTarget.subject;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/campaigns/${deleteCampaignTarget.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setDeleteCampaignTarget(null);
        toast.success(`Soft-deleted campaign "${deletedSubject}".`);
        await loadCampaigns();
        onChanged();
      } else {
        setDeleteCampaignTarget(null);
        toast.error('Could not delete campaign.');
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleAddSubscriber = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubError('');
    const res = await fetch('/api/admin/campaigns/subscribers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: newSubEmail }),
    });
    const data = await res.json();
    if (!res.ok) {
      setSubError(data.error || 'Unable to add subscriber.');
      return;
    }
    setSubDialogOpen(false);
    setNewSubEmail('');
    toast.success('Subscriber added to newsletter audience.');
    await loadCampaigns();
    onChanged();
  };

  const handleSubscriberToggle = async (sub: SubscriberRow) => {
    const nextStatus = sub.status === 'ARCHIVED' ? 'NEW' : 'ARCHIVED';
    const res = await fetch(`/api/admin/submissions/${sub.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      toast.success(
        nextStatus === 'ARCHIVED'
          ? `Archived subscriber ${sub.email || sub.referenceCode}.`
          : `Reactivated subscriber ${sub.email || sub.referenceCode}.`
      );
      await loadCampaigns();
      onChanged();
    } else {
      toast.error('Could not update subscriber status.');
    }
  };

  const confirmSubscriberDelete = async () => {
    if (!deleteSubTarget) return;
    const deletedLabel = deleteSubTarget.email || deleteSubTarget.referenceCode;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/submissions/${deleteSubTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        setDeleteSubTarget(null);
        toast.success(`Removed subscriber ${deletedLabel}.`);
        await loadCampaigns();
        onChanged();
      } else {
        setDeleteSubTarget(null);
        toast.error('Could not remove subscriber.');
      }
    } finally {
      setDeleting(false);
    }
  };

  const pagedCampaigns = campaigns.slice((campPage - 1) * campPageSize, campPage * campPageSize);
  const pagedSubscribers = subscribers.slice((subPage - 1) * subPageSize, subPage * subPageSize);

  const sentCampaignCount = campaigns.filter((c) => c.status === 'SENT').length;
  const draftCampaignCount = campaigns.filter((c) => c.status === 'DRAFT').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Campaign KPI Strip */}
      {/* Lets Review this later */}
      {/* <section className="admin-kpi-grid" aria-label="Newsletter Campaign Telemetry">
        <div className="admin-kpi-card">
          <div className="admin-kpi-label">ACTIVE SUBSCRIBERS</div>
          <div className="admin-kpi-value">{activeSubscriberCount}</div>
          <div className="admin-kpi-sub">OPTED-IN EMAILS</div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-label">SENT CAMPAIGNS</div>
          <div className="admin-kpi-value">{sentCampaignCount}</div>
          <div className="admin-kpi-sub">DELIVERED BROADCASTS</div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-label">SAVED DRAFTS</div>
          <div className="admin-kpi-value">{draftCampaignCount}</div>
          <div className="admin-kpi-sub">READY FOR REVIEW</div>
        </div>
        <div className="admin-kpi-card" style={{ gridColumn: 'span 2' }}>
          <div className="admin-kpi-label">RESEND TRANSPORT</div>
          <div className="admin-kpi-value" style={{ fontSize: '1.55rem', paddingTop: '6px' }}>
            {deliveryMode === 'resend' ? 'RESEND LIVE' : 'DEV CONSOLE FALLBACK'}
          </div>
          <div className="admin-kpi-sub">
            {deliveryMode === 'resend'
              ? 'Batch emails dispatch directly via Resend API'
              : 'Configure RESEND_API_KEY in .env for live inbox delivery'}
          </div>
        </div>
      </section> */}

      <section className="admin-card">
        <div className="admin-card-header">
          <div className="admin-filter-pills">
            {/* lets review this button later */}
            {/* <button
              type="button"
              className={`admin-filter-pill ${subTab === 'campaigns' ? 'active' : ''}`}
              onClick={() => {
                setSubTab('campaigns');
                void trackAdminView({
                  kind: 'PAGE_VIEW',
                  pageKey: 'campaigns',
                  subSection: 'Email Campaigns',
                });
              }}
            >
              Email Campaigns ({campaigns.length})
            </button> */}
            <button
              type="button"
              className={`admin-filter-pill ${subTab === 'subscribers' ? 'active' : ''}`}
              onClick={() => {
                setSubTab('subscribers');
                void trackAdminView({
                  kind: 'PAGE_VIEW',
                  pageKey: 'campaigns',
                  subSection: 'Article Subscribers',
                });
              }}
            >
              Article Subscribers ({subscribers.length})
            </button>
          </div>

          {subTab === 'campaigns' && canEdit && (
            <button type="button" className="admin-btn-primary" onClick={openCreate}>
              <Plus size={15} /> New Campaign
            </button>
          )}

          {subTab === 'subscribers' && canBroadcastAndDelete && (
            <button
              type="button"
              className="admin-btn-primary"
              onClick={() => {
                setSubError('');
                setSubDialogOpen(true);
              }}
            >
              <UserPlus size={15} /> Add Subscriber
            </button>
          )}
        </div>

        {subTab === 'campaigns' ? (
          <div
            tabIndex={0}
            role="region"
            aria-label="News campaigns table"
            className="admin-table-wrapper"
          >
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Delivery Stats</th>
                  <th>Author / Sent</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      Loading campaigns...
                    </td>
                  </tr>
                ) : campaigns.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      No news campaigns composed yet.
                    </td>
                  </tr>
                ) : (
                  pagedCampaigns.map((c) => (
                    <tr key={c.id}>
                      <th
                        scope="row"
                        title={c.subject}
                        style={{ fontFamily: 'var(--font-serif)', maxWidth: '280px' }}
                      >
                        <div>{truncateText(c.subject, 52)}</div>
                        {c.previewText && (
                          <div
                            title={c.previewText}
                            style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}
                          >
                            {truncateText(c.previewText, 72)}
                          </div>
                        )}
                      </th>
                      <td data-label="Status">
                        <span
                          className={`admin-badge ${
                            c.status === 'SENT'
                              ? 'badge-success'
                              : c.status === 'PARTIAL_FAILED'
                              ? 'badge-danger'
                              : 'badge-olive'
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td data-label="Stats">
                        {c.status === 'DRAFT'
                          ? `Target: ${activeSubscriberCount} active subscriber(s)`
                          : `${c.sentCount} sent / ${c.recipientCount} recipients`}
                      </td>
                      <td data-label="Author / Sent" style={{ fontSize: '0.8rem' }}>
                        <div>{c.createdBy}</div>
                        {c.sentAt && (
                          <div style={{ color: 'var(--text-muted)' }}>
                            Sent {new Date(c.sentAt).toLocaleString()}
                          </div>
                        )}
                      </td>
                      <td data-label="Actions">
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="admin-btn-secondary"
                            style={{ padding: '5px 9px' }}
                            onClick={() => {
                              setInspectTarget(c);
                              void trackAdminView({
                                kind: 'RECORD_VIEWED',
                                pageKey: 'campaigns',
                                subSection: 'News Campaign',
                                resourceTitle: c.subject,
                              });
                            }}
                          >
                            <Eye size={12} /> Preview
                          </button>

                          {c.status !== 'SENT' && canEdit && (
                            <button
                              type="button"
                              className="admin-btn-secondary"
                              style={{ padding: '5px 9px' }}
                              onClick={() => openEdit(c)}
                            >
                              <Pencil size={12} /> Edit
                            </button>
                          )}

                          {canBroadcastAndDelete && (
                            <button
                              type="button"
                              className="admin-btn-secondary"
                              style={{ padding: '5px 9px' }}
                              disabled={sendingId === c.id}
                              onClick={() => handleSendTest(c)}
                            >
                              <Mail size={12} /> Test Me
                            </button>
                          )}

                          {c.status !== 'SENT' && canBroadcastAndDelete && (
                            <button
                              type="button"
                              className="admin-btn-primary"
                              style={{ padding: '5px 10px', fontSize: '0.7rem' }}
                              disabled={sendingId === c.id || activeSubscriberCount === 0}
                              onClick={() => setBroadcastTarget(c)}
                            >
                              <Send size={12} /> Broadcast
                            </button>
                          )}

                          {canBroadcastAndDelete && (
                            <button
                              type="button"
                              className="admin-btn-danger"
                              style={{ padding: '5px 8px' }}
                              onClick={() => setDeleteCampaignTarget(c)}
                              aria-label={`Delete ${c.subject}`}
                            >
                              <Trash2 size={12} />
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
          <div
            tabIndex={0}
            role="region"
            aria-label="Newsletter subscribers table"
            className="admin-table-wrapper"
          >
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Subscriber Email</th>
                  <th>Reference</th>
                  <th>Status</th>
                  <th>Joined</th>
                  {canEdit && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {subscribers.length === 0 ? (
                  <tr>
                    <td colSpan={canEdit ? 5 : 4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      No newsletter subscribers recorded yet.
                    </td>
                  </tr>
                ) : (
                  pagedSubscribers.map((sub) => (
                    <tr key={sub.id}>
                      <th scope="row">{sub.email || '—'}</th>
                      <td data-label="Reference">{sub.referenceCode}</td>
                      <td data-label="Status">
                        <span
                          className={`admin-badge ${
                            sub.status === 'ARCHIVED' ? 'badge-neutral' : 'badge-success'
                          }`}
                        >
                          {sub.status === 'ARCHIVED' ? 'UNSUBSCRIBED' : 'ACTIVE'}
                        </span>
                      </td>
                      <td data-label="Joined" style={{ fontSize: '0.8rem' }}>
                        {new Date(sub.createdAt).toLocaleDateString()}
                      </td>
                      {canEdit && (
                        <td data-label="Actions">
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button
                              type="button"
                              className="admin-btn-secondary"
                              style={{ padding: '5px 9px' }}
                              onClick={() => handleSubscriberToggle(sub)}
                            >
                              {sub.status === 'ARCHIVED' ? 'Reactivate' : 'Unsubscribe'}
                            </button>
                            {canBroadcastAndDelete && (
                              <button
                                type="button"
                                className="admin-btn-danger"
                                style={{ padding: '5px 8px' }}
                                onClick={() => setDeleteSubTarget(sub)}
                                aria-label={`Delete subscriber ${sub.email || sub.referenceCode}`}
                              >
                                <Trash2 size={12} />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {subTab === 'campaigns' ? (
          <TablePagination
            page={campPage}
            pageSize={campPageSize}
            totalCount={campaigns.length}
            onPageChange={setCampPage}
            onPageSizeChange={(next) => {
              setCampPageSize(next);
              setCampPage(1);
            }}
            itemLabel="campaigns"
          />
        ) : (
          <TablePagination
            page={subPage}
            pageSize={subPageSize}
            totalCount={subscribers.length}
            onPageChange={setSubPage}
            onPageSizeChange={(next) => {
              setSubPageSize(next);
              setSubPage(1);
            }}
            itemLabel="subscribers"
          />
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteCampaignTarget)}
        title="CONFIRM CAMPAIGN SOFT DELETE"
        message={
          deleteCampaignTarget ? (
            <>
              Soft-delete news campaign <strong>{deleteCampaignTarget.subject}</strong>? Only a{' '}
              <strong>SUPER_ADMIN</strong> can restore it from the deleted archive.
            </>
          ) : (
            ''
          )
        }
        confirmLabel="Move to Trash"
        busy={deleting}
        onConfirm={confirmDeleteCampaign}
        onCancel={() => setDeleteCampaignTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteSubTarget)}
        title="CONFIRM SUBSCRIBER REMOVAL"
        message={
          deleteSubTarget ? (
            <>
              Soft-delete subscriber{' '}
              <strong>{deleteSubTarget.email || deleteSubTarget.referenceCode}</strong> from active
              newsletter delivery?
            </>
          ) : (
            ''
          )
        }
        confirmLabel="Move to Trash"
        busy={deleting}
        onConfirm={confirmSubscriberDelete}
        onCancel={() => setDeleteSubTarget(null)}
      />

      {/* Compose / Edit Campaign Dialog */}
      <AdminDialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingId ? 'EDIT CAMPAIGN DRAFT' : 'COMPOSE NEWS CAMPAIGN'}
        maxWidth="840px"
        footer={
          <>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => setEditorOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="campaign-editor-form"
              className="admin-btn-primary"
              disabled={saving}
            >
              <Check size={14} /> {saving ? 'SAVING...' : 'Save Draft'}
            </button>
          </>
        }
      >
        <div className="admin-filter-pills" role="tablist" aria-label="Campaign composer view">
          <button
            type="button"
            role="tab"
            aria-selected={composerTab === 'compose'}
            className={`admin-filter-pill ${composerTab === 'compose' ? 'active' : ''}`}
            onClick={() => setComposerTab('compose')}
          >
            Compose
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={composerTab === 'preview'}
            className={`admin-filter-pill ${composerTab === 'preview' ? 'active' : ''}`}
            onClick={() => setComposerTab('preview')}
          >
            Live Email Preview
          </button>
        </div>

        <form
          id="campaign-editor-form"
          onSubmit={handleSaveCampaign}
          className="admin-form"
          style={composerTab === 'preview' ? { display: 'none' } : undefined}
        >
          {editorError && <div className="admin-alert admin-alert-error">{editorError}</div>}

          <div className="admin-field">
            <label htmlFor="cmp-subject" className="admin-label">
              EMAIL SUBJECT LINE
            </label>
            <input
              id="cmp-subject"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. PhoennixAI Dispatch: Deterministic Multi-Agent Workflows"
              className="admin-input"
            />
          </div>

          <div className="admin-field">
            <label htmlFor="cmp-preview" className="admin-label">
              INBOX PREVIEW TEXT (OPTIONAL)
            </label>
            <input
              id="cmp-preview"
              value={previewText}
              onChange={(e) => setPreviewText(e.target.value)}
              placeholder="Short summary line displayed in subscriber inboxes"
              className="admin-input"
            />
          </div>

          <div className="admin-field">
            <label htmlFor="cmp-body" className="admin-label">
              CAMPAIGN MESSAGE BODY (RICH EDITOR OR HTML PASTE)
            </label>
            <RichTextEditor
              id="cmp-body"
              label="Campaign Message Body"
              mode="email"
              value={bodyText}
              onChange={setBodyText}
              minHeight="220px"
              placeholder="Write formatted copy, paste rich HTML, or switch to HTML Source to paste raw HTML..."
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '12px' }}>
            <div className="admin-field">
              <label htmlFor="cmp-cta-label" className="admin-label">
                BUTTON LABEL (OPTIONAL)
              </label>
              <input
                id="cmp-cta-label"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                placeholder="Read Full Briefing"
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="cmp-cta-url" className="admin-label">
                BUTTON URL (OPTIONAL)
              </label>
              <input
                id="cmp-cta-url"
                type="url"
                spellCheck={false}
                value={ctaUrl}
                onChange={(e) => setCtaUrl(e.target.value)}
                placeholder="https://phoennixai.com/blog"
                className="admin-input"
              />
            </div>
          </div>
        </form>

        {composerTab === 'preview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {editorError && <div className="admin-alert admin-alert-error">{editorError}</div>}
            <div className="admin-alert admin-alert-success" style={{ padding: '8px 12px', fontSize: '0.84rem' }}>
              This preview renders the exact HTML document delivered to subscriber inboxes.
            </div>
            <iframe
              sandbox=""
              title="Live email preview"
              srcDoc={buildCampaignEmailHtml({
                subject: subject.trim() || '(Untitled Campaign)',
                previewText,
                bodyText,
                ctaLabel,
                ctaUrl,
                footerEmail,
                footerAddress,
              })}
              style={{
                width: '100%',
                height: '460px',
                border: '1px solid var(--border-strong)',
                borderRadius: '4px',
                background: '#f8f8f5',
              }}
            />
          </div>
        )}
      </AdminDialog>

      {/* Preview Campaign Dialog */}
      <AdminDialog
        open={Boolean(inspectTarget)}
        onClose={() => setInspectTarget(null)}
        title="CAMPAIGN DISPATCH PREVIEW"
        maxWidth="760px"
        footer={
          <button
            type="button"
            className="admin-btn-secondary"
            onClick={() => setInspectTarget(null)}
          >
            Close
          </button>
        }
      >
        {inspectTarget && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="admin-badge badge-olive">{inspectTarget.status}</span>
                {inspectTarget.previewText && (
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    Preview: {inspectTarget.previewText}
                  </span>
                )}
              </div>
              <span
                style={{
                  fontFamily: "'Fira Code', var(--font-mono)",
                  fontSize: '0.72rem',
                  color: 'var(--text-muted)',
                }}
              >
                {inspectTarget.status === 'DRAFT'
                  ? `Target: ${activeSubscriberCount} active subscriber(s)`
                  : `Delivered: ${inspectTarget.sentCount}/${inspectTarget.recipientCount}`}
              </span>
            </div>

            <iframe
              sandbox=""
              title="Campaign dispatch preview"
              srcDoc={buildCampaignEmailHtml({
                subject: inspectTarget.subject,
                previewText: inspectTarget.previewText,
                bodyText: inspectTarget.bodyText,
                ctaLabel: inspectTarget.ctaLabel,
                ctaUrl: inspectTarget.ctaUrl,
                footerEmail,
                footerAddress,
              })}
              style={{
                width: '100%',
                height: '500px',
                border: '1px solid var(--border-strong)',
                borderRadius: '4px',
                background: '#f8f8f5',
              }}
            />
          </div>
        )}
      </AdminDialog>

      {/* Confirm Broadcast Dialog */}
      <AdminDialog
        open={Boolean(broadcastTarget)}
        onClose={() => setBroadcastTarget(null)}
        title="CONFIRM NEWSLETTER BROADCAST"
        maxWidth="500px"
        footer={
          broadcastTarget && (
            <>
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => setBroadcastTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn-primary"
                disabled={sendingId === broadcastTarget.id}
                onClick={handleBroadcastConfirm}
              >
                <Send size={14} />{' '}
                {sendingId === broadcastTarget.id
                  ? 'SENDING...'
                  : `Confirm Send to ${activeSubscriberCount}`}
              </button>
            </>
          )
        }
      >
        {broadcastTarget && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p>
              You are about to send <strong>&ldquo;{broadcastTarget.subject}&rdquo;</strong> to{' '}
              <strong>{activeSubscriberCount}</strong> active newsletter subscriber(s).
            </p>
            <div className="admin-alert admin-alert-warn">
              <span>
                You can first send a preview to <strong>{currentUserEmail}</strong> via{' '}
                <em>Test Me</em> before broadcasting.
              </span>
            </div>
          </div>
        )}
      </AdminDialog>

      {/* Add Subscriber Dialog */}
      <AdminDialog
        open={subDialogOpen}
        onClose={() => setSubDialogOpen(false)}
        title="ADD NEWSLETTER SUBSCRIBER"
        maxWidth="460px"
        footer={
          <>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => setSubDialogOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" form="add-sub-form" className="admin-btn-primary">
              <Check size={14} /> Add Subscriber
            </button>
          </>
        }
      >
        <form id="add-sub-form" onSubmit={handleAddSubscriber} className="admin-form">
          {subError && <div className="admin-alert admin-alert-error">{subError}</div>}
          <div className="admin-field">
            <label htmlFor="new-sub-email" className="admin-label">
              SUBSCRIBER EMAIL ADDRESS
            </label>
            <input
              id="new-sub-email"
              type="email"
              spellCheck={false}
              required
              value={newSubEmail}
              onChange={(e) => setNewSubEmail(e.target.value)}
              placeholder="subscriber@company.com"
              className="admin-input"
            />
          </div>
        </form>
      </AdminDialog>
    </div>
  );
}

