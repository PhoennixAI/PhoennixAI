'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SolutionsSubnav from '@/components/SolutionsSubnav';
import ConnectModal from '@/components/ConnectModal';
import VideoModal from '@/components/VideoModal';
import { CASE_STUDIES, type CaseStudyItem } from '@/data/caseStudies';

export default function CaseStudiesHubPage() {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectTopic, setConnectTopic] = useState<string | undefined>(undefined);
  const [caseStudies, setCaseStudies] = useState<CaseStudyItem[]>(CASE_STUDIES);

  useEffect(() => {
    fetch('/api/public/content?type=case-studies')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.items) && d.items.length > 0) {
          setCaseStudies(d.items);
        }
      })
      .catch(() => {});
  }, []);

  const handleOpenConnect = (topic?: string) => {
    setConnectTopic(topic);
    setConnectModalOpen(true);
  };

  return (
    <div className="solutions-page-wrapper">
      <Navbar
        onOpenConnect={handleOpenConnect}
        onOpenDemo={() => setVideoModalOpen(true)}
      />

      <main style={{ flex: 1 }}>
        <SolutionsSubnav
          subnavFirst
          title="CLIENT CASE STUDIES"
          subtitle="Auditable architectural case studies detailing bottlenecks resolved, private production pipelines deployed, and concrete financial outcomes."
        />

        <section className="solutions-cases-section" id="case-studies">
          <div className="container">
           

            <div className="solutions-cases-list" data-aos="fade-up" data-aos-duration="650">
              {caseStudies.map((cs) => (
                <div key={cs.slug} className="solutions-case-row">
                  <div className="solutions-case-metric">{cs.metric}</div>
                  <div className="solutions-case-body">
                    <div className="solutions-case-client">{cs.client}</div>
                    <p className="solutions-case-summary">{cs.summary}</p>
                  </div>
                  <div className="solutions-case-action">
                    <Link
                      href={`/solutions-hub/case-studies/${cs.slug}`}
                      className="solutions-case-link"
                    >
                      READ CASE STUDY
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Enterprise Metrics CTA Banner */}
        <section className="site-cta-banner-section">
          <div className="container">
            <div className="partner-cta-card" data-aos="fade-up" data-aos-duration="700">
              <div className="partner-cta-content">
                <h2 className="partner-cta-title">Want these metrics for your enterprise?</h2>
                <p className="partner-cta-subtitle">
                  Book an initial architectural scoping session to analyze your bottlenecks.
                </p>
                <button
                  type="button"
                  className="partner-cta-btn"
                  onClick={() => handleOpenConnect('Case Studies: Book Session')}
                >
                  Book Session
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

