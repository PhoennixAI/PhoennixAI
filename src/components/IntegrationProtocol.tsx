'use client';

import React from 'react';
import {
  ClipboardCheck,
  DraftingCompass,
  Plug,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react';

interface ProtocolPhase {
  phase: string;
  title: string;
  desc: string;
  deliverable: string;
  icon: LucideIcon;
}

const phases: ProtocolPhase[] = [
  {
    phase: 'PHASE 01',
    title: 'OPERATIONAL AUDIT',
    desc: 'We conduct a rigorous, deep-dive diagnostic of your current tech stack, human-in-the-loop dependencies, and operational bottlenecks.',
    deliverable: 'DELIVERABLE: COMPREHENSIVE FRICTION MAP',
    icon: ClipboardCheck,
  },
  {
    phase: 'PHASE 02',
    title: 'STRATEGY BLUEPRINT',
    desc: 'Our engineers architect a precise AI integration blueprint, defining exact model selection, pipeline logic, and projected efficiency gains.',
    deliverable: 'DELIVERABLE: TECHNICAL ARCHITECTURE SPEC',
    icon: DraftingCompass,
  },
  {
    phase: 'PHASE 03',
    title: 'SYSTEM INTEGRATION',
    desc: 'We deploy custom agents and custom LLM pipelines directly into your existing infrastructure with zero operational downtime.',
    deliverable: 'DELIVERABLE: LIVE PRODUCTION DEPLOY',
    icon: Plug,
  },
  {
    phase: 'PHASE 04',
    title: 'LOGIC TUNING',
    desc: 'Continuous observation and iterative prompt refinement ensure your AI systems adapt to changing real-world data distributions.',
    deliverable: 'DELIVERABLE: WEEKLY PERFORMANCE LOGS',
    icon: SlidersHorizontal,
  },
];

export default function IntegrationProtocol() {
  return (
    <section id="protocol" className="section-wrapper" aria-label="Integration Protocol">
      <div className="container">
        {/* Section Header */}
        <div className="section-header-centered" data-aos="fade-up">
          <div className="testimonials-badge">
            <span className="dot" />
            DEPLOYMENT FRAMEWORK
          </div>

          <h2 className="section-title">OUR INTEGRATION PROTOCOL</h2>

          <p className="section-subtitle">
            We eliminate the ambiguity of AI adoption. Our standardized, four-stage pipeline guarantees a deterministic path from initial diagnostic to high-performance production systems.
          </p>
        </div>

        {/* Staggered Cards with Dotted Circuit Traces & Nodes */}
        <div className="protocol-container-relative" data-aos="fade-up">
          {/* Dotted Circuit Traces & Olive Nodes Overlay */}
          <svg
            className="protocol-traces-desktop"
            viewBox="0 0 1200 535"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* Trace 1: Rises above Phase 01, turns right, points to Phase 02 with olive node */}
            <path
              d="M 141 190 L 141 95 L 293 95"
              stroke="rgba(171, 169, 68, 0.95)"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx="298" cy="95" r="5.5" fill="rgba(171, 169, 68, 1)" />

            {/* Trace 2: From right of Phase 02, travels right, turns down to top-middle of Phase 03 with olive node */}
            <path
              d="M 588 55 L 753 55 L 753 163"
              stroke="rgba(171, 169, 68, 0.95)"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx="753" cy="168" r="5.5" fill="rgba(171, 169, 68, 1)" />

            {/* Trace 3: Under Phase 03/04, runs right, turns up, points to Phase 04 with olive node */}
            <path
              d="M 760 470 L 960 470 L 960 404"
              stroke="rgba(171, 169, 68, 0.95)"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx="960" cy="399" r="5.5" fill="rgba(171, 169, 68, 1)" />
          </svg>

          {/* 4 Cards Grid */}
          <div className="protocol-grid">
            {phases.map((item, idx) => {
              const PhaseIcon = item.icon;
              return (
                <div
                  key={idx}
                  className={`protocol-card protocol-card-${idx + 1}`}
                  data-aos="fade-up"
                  data-aos-delay={(idx + 1) * 80}
                >
                  <div>
                    <div className="protocol-top">
                      <span className="protocol-phase-badge">{item.phase}</span>
                      <div className="protocol-icon" aria-hidden="true">
                        <PhaseIcon size={15} strokeWidth={2} />
                      </div>
                    </div>

                    <div className="protocol-body">
                      <h3 className="protocol-title">{item.title}</h3>
                      <p className="protocol-desc">{item.desc}</p>
                    </div>
                  </div>

                  <div className="protocol-deliverable">
                    {item.deliverable}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
