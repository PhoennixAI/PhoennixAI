'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SolutionsSubnav from '@/components/SolutionsSubnav';
import ConnectModal from '@/components/ConnectModal';
import VideoModal from '@/components/VideoModal';
import { Flame } from 'lucide-react';

export default function InHouseLabsPage() {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectTopic, setConnectTopic] = useState<string | undefined>(undefined);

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
          title="IN-HOUSE LABS"
          subtitle="Interactive production sandboxes built to test enterprise AI support ticketing and intelligent compute cost routing live in your browser."
        />

        <section className="solutions-labs-section" id="in-house-labs">
          <div className="container">
            

            {/* Lab 1: AI Customer Helpdesk */}
            <div className="solutions-lab-row" data-aos="fade-up" data-aos-duration="650">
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

