'use client';

import React, { useState } from 'react';
import {
  Inbox,
  Handshake,
  Briefcase,
  PhoneCall,
  ShieldCheck,
  ShieldAlert,
  ArrowUpRight,
  FileText,
  Layers,
  Mail,
  Megaphone,
  Boxes,
  Globe,
  Users,
  Trash2,
  Eye,
} from 'lucide-react';
import AdminDialog from './AdminDialog';

export interface OverviewData {
  kpis: {
    totalSubmissions: number;
    unreadSubmissions: number;
    byType: Record<string, { total: number; unread: number }>;
    content: {
      publishedPosts: number;
      draftPosts: number;
      caseStudies: number;
      activeRoles: number;
      closedRoles: number;
      whiteLabelTemplates: number;
      faqs: number;
      campaignsSent?: number;
    };
    security: {
      twoFactorEnabled: boolean;
      failedLogins24h: number;
      lockedAccountsCount: number;
      blockedIpsCount: number;
      adminsWith2fa: number;
      totalAdmins: number;
      softDeletedCount?: number;
    };
  };
  recentSubmissions: {
    id: string;
    referenceCode: string;
    type: string;
    status: string;
    fullName: string | null;
    email: string | null;
    companyName: string | null;
    sourcePage: string;
    summary: string | null;
    cvFileName: string | null;
    createdAt: string;
  }[];
  recentAuditLogs: {
    id: string;
    action: string;
    ipAddress: string;
    userAgent?: string | null;
    details: string | null;
    createdAt: string;
    adminUser?: { email: string; fullName: string } | null;
  }[];
  auditScope?: 'ALL' | 'SELF';
}

interface OverviewTabProps {
  data: OverviewData | null;
  loading: boolean;
  userRole?: string;
  onNavigateTab: (tab: string) => void;
}

export default function OverviewTab({
  data,
  loading,
  userRole = 'ADMIN',
  onNavigateTab,
}: OverviewTabProps) {
  const [selectedLog, setSelectedLog] = useState<OverviewData['recentAuditLogs'][number] | null>(
    null
  );

  if (loading || !data) {
    return (
      <div className="admin-card">
        <p style={{ color: 'var(--text-muted)' }}>Loading operational telemetry from the database...</p>
      </div>
    );
  }

  const { kpis, recentSubmissions, recentAuditLogs, auditScope } = data;
  const partnerCount = kpis.byType.PARTNERSHIP || { total: 0, unread: 0 };
  const careerCount = kpis.byType.CAREER || { total: 0, unread: 0 };
  const licensingUnread =
    (kpis.byType.WHITE_LABEL?.unread || 0) + (kpis.byType.BOOKING?.unread || 0);
  const licensingTotal =
    (kpis.byType.WHITE_LABEL?.total || 0) + (kpis.byType.BOOKING?.total || 0);
  const newsletterCount = kpis.byType.NEWSLETTER?.total || 0;
  const sec = kpis.security;
  const hasLocks = sec.lockedAccountsCount > 0 || sec.blockedIpsCount > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Executive KPI Ribbon */}
      <section aria-label="Key Performance Indicators" className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-label">INBOUND LEADS</div>
          <div className="admin-kpi-value">{kpis.totalSubmissions}</div>
          <div className="admin-kpi-sub">
            <Inbox size={14} />
            <span>{kpis.unreadSubmissions} UNREAD IN TRIAGE</span>
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-label">PARTNERSHIPS</div>
          <div className="admin-kpi-value">{partnerCount.total}</div>
          <div className="admin-kpi-sub">
            <Handshake size={14} />
            <span>{partnerCount.unread} PENDING REVIEW</span>
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-label">CAREERS PIPELINE</div>
          <div className="admin-kpi-value">{careerCount.total}</div>
          <div className="admin-kpi-sub">
            <Briefcase size={14} />
            <span>{careerCount.unread} NEW CANDIDATES</span>
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-label">LICENSING &amp; CALLS</div>
          <div className="admin-kpi-value">{licensingTotal}</div>
          <div className="admin-kpi-sub">
            <PhoneCall size={14} />
            <span>{licensingUnread} UNPROCESSED</span>
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-label">SECURITY SHIELD</div>
          <div className="admin-kpi-value" style={{ fontSize: '1.75rem', paddingTop: '4px' }}>
            {hasLocks ? 'ALERT' : sec.twoFactorEnabled ? 'HARDENED' : '2FA OFF'}
          </div>
          <div className="admin-kpi-sub">
            {hasLocks ? (
              <ShieldAlert size={14} color="#9b1c1c" />
            ) : (
              <ShieldCheck size={14} color="var(--primary-olive)" />
            )}
            <span>{sec.failedLogins24h} FAILED LOGINS (24H)</span>
          </div>
        </div>
      </section>

      {/* Main Split Grid */}
      <div className="admin-split-grid">
        {/* Left: Recent Inbound Stream */}
        <section className="admin-card" aria-labelledby="overview-recent-leads">
          <div className="admin-card-header">
            <h2 id="overview-recent-leads" className="admin-card-title">
              RECENT INBOUND TRIAGE
            </h2>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => onNavigateTab('submissions')}
            >
              Open Full Inbox <ArrowUpRight size={13} />
            </button>
          </div>

          {recentSubmissions.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', padding: '12px 0' }}>
              No website submissions recorded yet. Submissions from Partners, Careers, Solutions
              Hub, About, and Blog newsletter appear here immediately.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recentSubmissions.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: '12px 14px',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '4px',
                    background: '#fcfcfb',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="admin-badge badge-olive">{item.type}</span>
                      <span className="admin-badge badge-neutral">{item.referenceCode}</span>
                      <span
                        className={`admin-badge ${
                          item.status === 'NEW' ? 'badge-slate' : 'badge-neutral'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <span
                      style={{
                        fontFamily: "'Fira Code', var(--font-mono)",
                        fontSize: '0.7rem',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.96rem' }}>
                    {item.companyName || item.fullName || item.email || 'Anonymous Submission'}
                    {item.email && item.companyName ? ` · ${item.email}` : ''}
                  </div>
                  {item.summary && (
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                      {item.summary}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right: Content Inventory & Security Activity */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <section className="admin-card" aria-labelledby="overview-inventory">
            <h2 id="overview-inventory" className="admin-card-title">
              LIVE CONTENT INVENTORY
            </h2>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: '10px',
              }}
            >
              <button
                type="button"
                onClick={() => onNavigateTab('blog')}
                style={{
                  textAlign: 'left',
                  padding: '12px',
                  background: 'var(--bg-sand)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                <div className="admin-kpi-label">
                  <FileText size={12} style={{ marginRight: '5px' }} />
                  BLOG ARTICLES
                </div>
                <div className="admin-kpi-value" style={{ fontSize: '1.7rem', marginTop: '6px' }}>
                  {kpis.content.publishedPosts}
                </div>
                <div className="admin-kpi-sub">{kpis.content.draftPosts} DRAFT</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('case-studies')}
                style={{
                  textAlign: 'left',
                  padding: '12px',
                  background: 'var(--bg-sand)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                <div className="admin-kpi-label">
                  <Layers size={12} style={{ marginRight: '5px' }} />
                  CASE STUDIES
                </div>
                <div className="admin-kpi-value" style={{ fontSize: '1.7rem', marginTop: '6px' }}>
                  {kpis.content.caseStudies}
                </div>
                <div className="admin-kpi-sub">SOLUTIONS HUB</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('careers')}
                style={{
                  textAlign: 'left',
                  padding: '12px',
                  background: 'var(--bg-sand)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                <div className="admin-kpi-label">
                  <Briefcase size={12} style={{ marginRight: '5px' }} />
                  OPEN ROLES
                </div>
                <div className="admin-kpi-value" style={{ fontSize: '1.7rem', marginTop: '6px' }}>
                  {kpis.content.activeRoles}
                </div>
                <div className="admin-kpi-sub">{kpis.content.closedRoles} CLOSED</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('submissions')}
                style={{
                  textAlign: 'left',
                  padding: '12px',
                  background: 'var(--bg-sand)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                <div className="admin-kpi-label">
                  <Mail size={12} style={{ marginRight: '5px' }} />
                  NEWSLETTER
                </div>
                <div className="admin-kpi-value" style={{ fontSize: '1.7rem', marginTop: '6px' }}>
                  {newsletterCount}
                </div>
                <div className="admin-kpi-sub">SUBSCRIBERS</div>
              </button>
            </div>

            <div className="admin-inventory-footer">
              <div className="admin-inventory-chips">
                <button
                  type="button"
                  className="admin-inventory-chip"
                  onClick={() => onNavigateTab('catalog')}
                >
                  <span>WHITE-LABEL KITS</span>
                  <strong>{kpis.content.whiteLabelTemplates}</strong>
                </button>
                <button
                  type="button"
                  className="admin-inventory-chip"
                  onClick={() => onNavigateTab('catalog')}
                >
                  <span>SERVICE FAQS</span>
                  <strong>{kpis.content.faqs}</strong>
                </button>
                <button
                  type="button"
                  className="admin-inventory-chip"
                  onClick={() => onNavigateTab('campaigns')}
                >
                  <span>CAMPAIGNS SENT</span>
                  <strong>{kpis.content.campaignsSent ?? 0}</strong>
                </button>
                {userRole === 'SUPER_ADMIN' && (
                  <button
                    type="button"
                    className="admin-inventory-chip"
                    onClick={() => onNavigateTab('users')}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <Trash2 size={11} /> SOFT-DELETED
                    </span>
                    <strong>{sec.softDeletedCount ?? 0}</strong>
                  </button>
                )}
              </div>

              <div className="admin-shortcut-strip">
                <span className="admin-shortcut-label">QUICK WORKSPACE ACTIONS</span>
                <div className="admin-shortcut-actions">
                  <button
                    type="button"
                    className="admin-shortcut-btn"
                    onClick={() => onNavigateTab('campaigns')}
                  >
                    <Megaphone size={12} /> Article Subscribers
                  </button>
                  <button
                    type="button"
                    className="admin-shortcut-btn"
                    onClick={() => onNavigateTab('catalog')}
                  >
                    <Boxes size={12} /> Marketplace &amp; FAQs
                  </button>
                  <button
                    type="button"
                    className="admin-shortcut-btn"
                    onClick={() => onNavigateTab('site-settings')}
                  >
                    <Globe size={12} /> Footer &amp; Socials
                  </button>
                  {(userRole === 'SUPER_ADMIN' || userRole === 'ADMIN') && (
                    <button
                      type="button"
                      className="admin-shortcut-btn"
                      onClick={() => onNavigateTab('users')}
                    >
                      <Users size={12} /> Admin Users
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className="admin-card" aria-labelledby="overview-security-feed">
            <div className="admin-card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h2 id="overview-security-feed" className="admin-card-title">
                  SECURITY AUDIT FEED
                </h2>
                <span className="admin-badge badge-neutral">
                  {auditScope === 'ALL' ? 'ALL WORKSPACE LOGS' : 'YOUR LOGS ONLY'}
                </span>
              </div>
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => onNavigateTab('security')}
              >
                View Full Logs
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {recentAuditLogs.slice(0, 6).map((log) => (
                <div
                  key={log.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 0',
                    borderBottom: '1px dashed var(--border-subtle)',
                    fontSize: '0.84rem',
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontFamily: "'Fira Code', var(--font-mono)",
                        fontSize: '0.72rem',
                        fontWeight: 600,
                      }}
                    >
                      {log.action}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {log.details || log.adminUser?.email || 'System event'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div
                      style={{
                        textAlign: 'right',
                        fontFamily: "'Fira Code', var(--font-mono)",
                        fontSize: '0.68rem',
                        color: 'var(--text-muted)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <div>{log.ipAddress}</div>
                      <div>{new Date(log.createdAt).toLocaleTimeString()}</div>
                    </div>
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      style={{ padding: '4px 8px', fontSize: '0.68rem' }}
                      onClick={() => setSelectedLog(log)}
                    >
                      <Eye size={12} /> View Log
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <AdminDialog
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        title="SECURITY EVENT LOG"
        maxWidth="620px"
        footer={
          <>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => {
                setSelectedLog(null);
                onNavigateTab('security');
              }}
            >
              Open Full Audit Log
            </button>
            <button
              type="button"
              className="admin-btn-primary"
              onClick={() => setSelectedLog(null)}
            >
              Close
            </button>
          </>
        }
      >
        {selectedLog && (
          <>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span className="admin-badge badge-olive">{selectedLog.action}</span>
              <span className="admin-badge badge-neutral">IP: {selectedLog.ipAddress}</span>
            </div>
            <div className="admin-detail-grid">
              <div>
                <div className="admin-detail-key">EVENT ID</div>
                <div className="admin-detail-val">{selectedLog.id}</div>
              </div>
              <div>
                <div className="admin-detail-key">TIMESTAMP (LOCAL)</div>
                <div className="admin-detail-val">
                  {new Date(selectedLog.createdAt).toLocaleString()}
                </div>
              </div>
              <div>
                <div className="admin-detail-key">ACTOR</div>
                <div className="admin-detail-val">
                  {selectedLog.adminUser
                    ? `${selectedLog.adminUser.fullName} (${selectedLog.adminUser.email})`
                    : 'System / Unauthenticated'}
                </div>
              </div>
              <div>
                <div className="admin-detail-key">TIMESTAMP (ISO UTC)</div>
                <div className="admin-detail-val">
                  {new Date(selectedLog.createdAt).toISOString()}
                </div>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <div className="admin-detail-key">EVENT DETAILS</div>
                <div className="admin-detail-val">{selectedLog.details || '—'}</div>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <div className="admin-detail-key">USER AGENT</div>
                <div className="admin-detail-val">{selectedLog.userAgent || '—'}</div>
              </div>
            </div>
          </>
        )}
      </AdminDialog>
    </div>
  );
}

