'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BookingModal from '@/components/BookingModal';
import ConnectModal from '@/components/ConnectModal';
import VideoModal from '@/components/VideoModal';
import SafeRichContent from '@/components/SafeRichContent';
import type { CaseStudyItem } from '@/data/caseStudies';
import { ArrowLeft } from 'lucide-react';

interface CaseStudyDetailClientProps {
  study: CaseStudyItem;
}

export default function CaseStudyDetailClient({ study }: CaseStudyDetailClientProps) {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectTopic, setConnectTopic] = useState<string | undefined>(undefined);

  const handleOpenConnect = (topic?: string) => {
    setConnectTopic(topic);
    setConnectModalOpen(true);
  };

  return (
    <div className="cs-detail-page">
      <Navbar
        onOpenConnect={handleOpenConnect}
        onOpenDemo={() => setVideoModalOpen(true)}
      />

      <main>
        {/* Top Sand Header Band */}
        <section className="cs-detail-hero">
          <div className="container">
            <Link href="/solutions-hub/case-studies" className="sandbox-back-link">
              <ArrowLeft size={14} />
              <span>BACK</span>
            </Link>

            <div className="cs-detail-badges">
              <span className="cs-badge-client">{study.client}</span>
              <span className="cs-badge-infra">
                INFRASTRUCTURE TYPE: {study.infrastructureType}
              </span>
            </div>

            <h1 className="cs-detail-headline">{study.headline}</h1>
            <div className="cs-detail-date">{study.date}</div>
          </div>
        </section>

        {/* Bottom White Content Band */}
        <section className="cs-detail-body-section">
          <div className="container">
            <div className="cs-detail-grid">
              {/* Left Column: Metric & Tech Stack */}
              <aside className="cs-detail-sidebar">
                <div className="cs-detail-metric">{study.metric}</div>

                <div className="cs-detail-stack-label">TECH STACK</div>
                <div className="cs-detail-stack-tags">
                  {study.techStack.map((tag) => (
                    <span key={tag} className="cs-detail-stack-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </aside>

              {/* Right Column: Bottleneck, Architecture, Financial Impact */}
              <article className="cs-detail-narrative">
                <div className="cs-narrative-block">
                  <h2 className="cs-narrative-heading">The Bottleneck</h2>
                  <SafeRichContent html={study.bottleneck} className="cs-narrative-text" />
                </div>

                <div className="cs-narrative-block">
                  <h2 className="cs-narrative-heading">The Architecture</h2>
                  <SafeRichContent html={study.architecture} className="cs-narrative-text" />
                </div>

                <div className="cs-narrative-block">
                  <h2 className="cs-narrative-heading">The Financial Impact</h2>
                  <SafeRichContent html={study.financialImpact} className="cs-narrative-text" />
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Bottom Enterprise Scoping CTA Banner */}
        <section className="cs-detail-cta-section">
          <div className="container">
            <div className="partner-cta-card">
              <div className="partner-cta-content">
                <h2 className="partner-cta-title">Want these metrics for your enterprise?</h2>
                <p className="partner-cta-subtitle">
                  Book an initial architectural scoping session to analyze your bottlenecks.
                </p>
                <button
                  type="button"
                  className="partner-cta-btn"
                  onClick={() => setBookingModalOpen(true)}
                >
                  Book Scoping Session
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer onOpenDemo={() => setVideoModalOpen(true)} />

      <VideoModal
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
      />

      <BookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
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
