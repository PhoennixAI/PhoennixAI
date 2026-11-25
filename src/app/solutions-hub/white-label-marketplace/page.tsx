'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SolutionsSubnav from '@/components/SolutionsSubnav';
import ConnectModal from '@/components/ConnectModal';
import VideoModal from '@/components/VideoModal';
import WhiteLabelModal from '@/components/WhiteLabelModal';
import {
  DEFAULT_WHITE_LABEL_TEMPLATES,
  type WhiteLabelTemplateData,
} from '@/data/whiteLabelTemplates';
import { Monitor, Clock, Square } from 'lucide-react';

const ICON_MAP = {
  monitor: <Monitor size={20} strokeWidth={1.6} />,
  clock: <Clock size={20} strokeWidth={1.6} />,
  square: <Square size={20} strokeWidth={1.6} />,
};

export default function WhiteLabelMarketplacePage() {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectTopic, setConnectTopic] = useState<string | undefined>(undefined);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [templates, setTemplates] = useState<WhiteLabelTemplateData[]>(
    DEFAULT_WHITE_LABEL_TEMPLATES
  );

  useEffect(() => {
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
      <Navbar
        onOpenConnect={handleOpenConnect}
        onOpenDemo={() => setVideoModalOpen(true)}
      />

      <main style={{ flex: 1 }}>
        <SolutionsSubnav
          title="03 / WHITE-LABEL MARKETPLACE"
          subtitle="Production-hardened SaaS and AI automation cores ready for rapid white-label licensing, source customization, and client rollout."
        />

        <section className="solutions-marketplace-section" id="white-label-marketplace">
          <div className="container">
            <div className="solutions-section-eyebrow" data-aos="fade-up">
              WHITE-LABEL MARKETPLACE
            </div>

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

      <Footer onOpenDemo={() => setVideoModalOpen(true)} />

      <WhiteLabelModal
        isOpen={Boolean(selectedTemplate)}
        templateTitle={selectedTemplate}
        onClose={() => setSelectedTemplate(null)}
      />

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

