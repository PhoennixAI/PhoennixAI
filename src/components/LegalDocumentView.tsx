'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ConnectModal from '@/components/ConnectModal';
import VideoModal from '@/components/VideoModal';
import SafeRichContent from '@/components/SafeRichContent';
import { DEFAULT_SITE_SETTINGS } from '@/lib/site-settings';
import {
  LEGAL_ROUTE_MAP,
  type LegalDocumentItem,
  type LegalSlug,
} from '@/data/legalDocuments';
import { ShieldCheck, Calendar, Tag } from 'lucide-react';

const POLICY_NAV: { slug: LegalSlug; label: string }[] = [
  { slug: 'terms-and-conditions', label: 'Terms & Conditions' },
  { slug: 'privacy-policy', label: 'Privacy Policy' },
  { slug: 'cookie-policy', label: 'Cookie Policy' },
  { slug: 'product-security', label: 'Product Security' },
];

export default function LegalDocumentView({
  document,
  publishedSlugs,
}: {
  document: LegalDocumentItem;
  publishedSlugs?: LegalSlug[];
}) {
  const visiblePolicies = publishedSlugs
    ? POLICY_NAV.filter((item) => publishedSlugs.includes(item.slug))
    : POLICY_NAV;
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectTopic, setConnectTopic] = useState<string | undefined>(undefined);
  const [contactEmail, setContactEmail] = useState(DEFAULT_SITE_SETTINGS.contactEmail);
  const [registeredAddress, setRegisteredAddress] = useState(
    DEFAULT_SITE_SETTINGS.registeredAddress
  );

  useEffect(() => {
    fetch('/api/public/content?type=site-settings')
      .then((res) => res.json())
      .then((data) => {
        if (data?.settings?.contactEmail) {
          setContactEmail(data.settings.contactEmail);
        }
        if (data?.settings?.registeredAddress) {
          setRegisteredAddress(data.settings.registeredAddress);
        }
      })
      .catch(() => {});
  }, []);

  const handleOpenConnect = (topic?: string) => {
    setConnectTopic(topic);
    setConnectModalOpen(true);
  };

  return (
    <div className="legal-page-wrapper">
      <Navbar
        onOpenConnect={handleOpenConnect}
        onOpenDemo={() => setVideoModalOpen(true)}
      />

      <main style={{ flex: 1 }}>
        <section className="legal-hero-section">
          <div className="container">
            <div className="tag-badge" style={{ marginBottom: '14px' }}>
              <span className="dot" />
              {document.eyebrow}
            </div>

            <h1 className="legal-hero-title">{document.title}</h1>
            <p className="legal-hero-summary">{document.summary}</p>

            <div className="legal-meta-strip">
              <span className="legal-meta-item">
                <Calendar size={14} />
                <span>Effective Date: {document.effectiveDate}</span>
              </span>
              <span className="legal-meta-item">
                <Tag size={14} />
                <span>Version: {document.version}</span>
              </span>
              {document.slug === 'product-security' && (
                <span className="legal-meta-item">
                  <ShieldCheck size={14} />
                  <span>Enterprise Security Governance</span>
                </span>
              )}
            </div>
          </div>
        </section>

        <nav className="solutions-subnav" aria-label="Legal and Security Documents">
          <div className="container">
            <div className="solutions-subnav-links">
              {visiblePolicies.map((item) => (
                <Link
                  key={item.slug}
                  href={LEGAL_ROUTE_MAP[item.slug]}
                  className={`solutions-subnav-link ${
                    document.slug === item.slug ? 'active' : ''
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </nav>

        <section className="legal-content-section">
          <div className="container">
            <div className="legal-layout-grid">
              <article className="legal-document-card">
                <SafeRichContent html={document.contentHtml} mode="html" className="legal-prose" />
              </article>
              {/* review aside panel. later */}
              {/* <aside className="legal-sidebar-card" aria-label="Compliance Contact">
                <div className="legal-sidebar-eyebrow">COMPLIANCE &amp; GOVERNANCE</div>
                <h2 className="legal-sidebar-title">Need formal documentation?</h2>
                <p className="legal-sidebar-text">
                  Enterprise clients requesting executed DPAs, SOC security questionnaires, or
                  custom commercial agreements can contact our governance desk directly.
                </p>
                <div className="legal-sidebar-meta">
                  <div>PhoennixAI Ltd</div>
                  <div>{registeredAddress}</div>
                  <div>{contactEmail}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenConnect(`Legal Enquiry: ${document.title}`)}
                  className="solutions-demo-btn"
                  style={{ width: '100%' }}
                >
                  Contact Governance Team
                </button>
              </aside> */}
            </div>
          </div>
        </section>
      </main>

      <Footer onOpenDemo={() => setVideoModalOpen(true)} />

      <VideoModal
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
      />

      <ConnectModal
        isOpen={connectModalOpen}
        initialTopic={connectTopic}
        onClose={() => {
          setConnectModalOpen(false);
          setConnectTopic(undefined);
        }}
      />
    </div>
  );
}
