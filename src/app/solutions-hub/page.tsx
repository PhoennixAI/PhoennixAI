'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SolutionsSubnav from '@/components/SolutionsSubnav';
import ConnectModal from '@/components/ConnectModal';
import VideoModal from '@/components/VideoModal';
import WhiteLabelModal from '@/components/WhiteLabelModal';
import { CASE_STUDIES, type CaseStudyItem } from '@/data/caseStudies';
import {
  DEFAULT_WHITE_LABEL_TEMPLATES,
  type WhiteLabelTemplateData,
} from '@/data/whiteLabelTemplates';
import { Monitor, Clock, Square, Flame } from 'lucide-react';

const ICON_MAP = {
  monitor: <Monitor size={20} strokeWidth={1.6} />,
  clock: <Clock size={20} strokeWidth={1.6} />,
  square: <Square size={20} strokeWidth={1.6} />,
};

export default function SolutionsHubPage() {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectTopic, setConnectTopic] = useState<string | undefined>(undefined);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [caseStudies, setCaseStudies] = useState<CaseStudyItem[]>(CASE_STUDIES);
  const [templates, setTemplates] = useState<WhiteLabelTemplateData[]>(
    DEFAULT_WHITE_LABEL_TEMPLATES
  );

  useEffect(() => {
    fetch('/api/public/content?type=case-studies')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.items) && d.items.length > 0) {
          setCaseStudies(d.items);
        }
      })
      .catch(() => {});

    fetch('/api/public/content?type=white-label')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.items) && d.items.length > 0) {
          setTemplates(
            d.items.map(
              (item: {
                id: string;
                iconKey: 'monitor' | 'clock' | 'square';
                title: string;
                modalTitle: string;
                description: string;
                tags: string[];
              }) => ({
                id: item.id,
                iconKey: item.iconKey,
                title: item.title,
                modalTitle: item.modalTitle,
                description: item.description,
                tags: item.tags,
              })
            )
          );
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
      {/* Top Navbar */}
      <Navbar
        onOpenConnect={handleOpenConnect}
        onOpenDemo={() => setVideoModalOpen(true)}
      />

      <main>
        {/* HERO SECTION & TAB SUB-NAVIGATION BAR */}
        <SolutionsSubnav />

        {/* 01 / IN-HOUSE LABS */}
        <section className="solutions-labs-section" id="in-house-labs">
          <div className="container">
            

            {/* Lab 1: AI Customer Helpdesk */}
            <div className="solutions-lab-row" data-aos="fade-up" data-aos-duration="650">
              {/* Left: Helpdesk Preview Window */}
              <div className="lab-window-card">
                <div className="lab-window-bar">
                  <span className="lab-dot dot-amber" />
                  <span className="lab-dot dot-olive" />
                  <span className="lab-dot dot-slate" />
                </div>
                <div className="lab-helpdesk-body">
                  <div className="lab-helpdesk-sidebar">
                    <div className="lab-sidebar-heading">CONVERSATIONS</div>
                    <div className="lab-convo-item active">Order #4471</div>
                    <div className="lab-convo-item">Shipping delay</div>
                  </div>
                  <div className="lab-helpdesk-chat">
                    <div className="lab-msg-user-row">
                      <span className="lab-avatar-initials">JM</span>
                      <div className="lab-bubble-user">
                        Order #4471 hasn&apos;t arrived — can I get a refund?
                      </div>
                    </div>
                    <div className="lab-msg-ai-row">
                      <div className="lab-bubble-ai">
                        Refund issued — processing in 3–5 days.
                      </div>
                      <span className="lab-avatar-ai" aria-hidden="true">
                        <Flame size={13} />
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Copy & CTA */}
              <div className="solutions-lab-copy">
                <h2 className="solutions-lab-title">AI Customer Helpdesk</h2>
                <p className="solutions-lab-desc">
                  A production ready ticketing framework built to automate enterprise support
                  workflows locally, securely, and in real-time.
                </p>
                <Link
                  href="/solutions-hub/ai-customer-helpdesk"
                  className="solutions-demo-btn"
                >
                  LAUNCH LIVE DEMO
                </Link>
              </div>
            </div>

            {/* Lab 2: AI Cost Optimiser */}
            <div
              className="solutions-lab-row solutions-lab-row-reverse"
              data-aos="fade-up"
              data-aos-duration="650"
            >
              {/* Left: Copy & CTA */}
              <div className="solutions-lab-copy">
                <h2 className="solutions-lab-title">AI Cost Optimiser</h2>
                <p className="solutions-lab-desc">
                  Stop overpaying for compute. Let smart routing automatically slash your monthly
                  AI infrastructure bills.
                </p>
                <Link
                  href="/solutions-hub/ai-cost-optimiser"
                  className="solutions-demo-btn"
                >
                  LAUNCH LIVE DEMO
                </Link>
              </div>

              {/* Right: Monthly Spend By Model Widget */}
              <div className="lab-spend-card">
                <div className="lab-spend-header">MONTHLY SPEND BY MODEL</div>
                <div className="lab-spend-body">
                  <div className="lab-spend-figure-row">
                    <span className="lab-spend-amount">£4,120</span>
                    <span className="lab-spend-delta">↓ 32% vs. last month</span>
                  </div>

                  <div className="lab-spend-bars">
                    <div className="lab-spend-bar-item">
                      <div className="lab-spend-bar-meta">
                        <span>Claude-Opus</span>
                        <span>£1,840</span>
                      </div>
                      <div className="lab-spend-track">
                        <div className="lab-spend-fill fill-slate" style={{ width: '44%' }} />
                      </div>
                    </div>

                    <div className="lab-spend-bar-item">
                      <div className="lab-spend-bar-meta">
                        <span>GPT-4o</span>
                        <span>£1,310</span>
                      </div>
                      <div className="lab-spend-track">
                        <div className="lab-spend-fill fill-slate" style={{ width: '32%' }} />
                      </div>
                    </div>

                    <div className="lab-spend-bar-item">
                      <div className="lab-spend-bar-meta">
                        <span>Haiku-Lite</span>
                        <span>£970</span>
                      </div>
                      <div className="lab-spend-track">
                        <div className="lab-spend-fill fill-olive" style={{ width: '24%' }} />
                      </div>
                    </div>
                  </div>

                  <div className="lab-spend-metrics">
                    <div className="lab-spend-metric-box">
                      <div className="lab-spend-metric-val">90ms</div>
                      <div className="lab-spend-metric-label">AVG LATENCY</div>
                    </div>
                    <div className="lab-spend-metric-box">
                      <div className="lab-spend-metric-val">12,480</div>
                      <div className="lab-spend-metric-label">REQUESTS ROUTED</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 02 / CLIENT CASE STUDIES */}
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

        {/* 03 / WHITE-LABEL MARKETPLACE */}
        <section className="solutions-marketplace-section" id="white-label-marketplace">
          <div className="container">
         

            <div className="solutions-marketplace-grid">
              {templates.map((tpl, idx) => (
                <article
                  key={tpl.id}
                  className="solutions-tpl-card"
                  data-aos="fade-up"
                  data-aos-duration="600"
                  data-aos-delay={idx * 80}
                >
                  <div>
                    <div className="solutions-tpl-icon">
                      {ICON_MAP[tpl.iconKey] || ICON_MAP.monitor}
                    </div>
                    <h3 className="solutions-tpl-title">{tpl.title}</h3>
                    <p className="solutions-tpl-desc">{tpl.description}</p>
                    <div className="solutions-tpl-tags">
                      {tpl.tags.map((tag) => (
                        <span key={tag} className="solutions-tpl-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="solutions-tpl-btn"
                    onClick={() => setSelectedTemplate(tpl.modalTitle)}
                  >
                    REQUEST WHITE-LABEL INFO
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer onOpenDemo={() => setVideoModalOpen(true)} />

      {/* White-Label Licensing Enquiry Modal */}
      <WhiteLabelModal
        isOpen={Boolean(selectedTemplate)}
        templateTitle={selectedTemplate}
        onClose={() => setSelectedTemplate(null)}
      />

      {/* Global Modals */}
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
