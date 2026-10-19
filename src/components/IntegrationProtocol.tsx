'use client';

import React from 'react';
import { Search, Layers, Server, Sliders } from 'lucide-react';

interface ProtocolPhase {
  phase: string;
  title: string;
  desc: string;
  deliverable: string;
  icon: React.ReactNode;
}

const phases: ProtocolPhase[] = [
  {
    phase: 'PHASE 01',
    title: 'OPERATIONAL AUDIT',
    desc: 'We conduct a rigorous, deep-dive diagnostic of your current tech stack, human-in-the-loop dependencies, and operational bottlenecks.',
    deliverable: 'DELIVERABLE: COMPREHENSIVE FRICTION MAP',
    icon: <Search size={16} />,
  },
  {
    phase: 'PHASE 02',
    title: 'STRATEGY BLUEPRINT',
    desc: 'Our engineers architect a precise AI integration blueprint, defining exact model selection, pipeline logic, and projected efficiency gains.',
    deliverable: 'DELIVERABLE: TECHNICAL ARCHITECTURE SPEC',
    icon: <Layers size={16} />,
  },
  {
    phase: 'PHASE 03',
    title: 'SYSTEM INTEGRATION',
    desc: 'We deploy custom agents and custom LLM pipelines directly into your existing infrastructure with zero operational downtime.',
    deliverable: 'DELIVERABLE: LIVE PRODUCTION DEPLOY',
    icon: <Server size={16} />,
  },
  {
    phase: 'PHASE 04',
    title: 'LOGIC TUNING',
    desc: 'Continuous observation and iterative prompt refinement ensure your AI systems adapt to changing real-world data-distributions.',
    deliverable: 'DELIVERABLE: WEEKLY PERFORMANCE LOGS',
    icon: <Sliders size={16} />,
  },
];

export default function IntegrationProtocol() {
  return (
    <section id="protocol" className="section-wrapper" aria-label="Integration Protocol">
      <div className="container">
        {/* Section Header */}
        <div className="section-header-centered" data-aos="fade-up">
          <div className="tag-badge">
            <span className="dot" />
            DEPLOYMENT FRAMEWORK
          </div>

          <h2 className="section-title">OUR INTEGRATION PROTOCOL</h2>

          <p className="section-subtitle">
            We eliminate the ambiguity of AI adoption. Our standardized, four-stage pipeline guarantees a deterministic path from initial diagnostic to high-performance production systems.
          </p>
        </div>

        {/* 4 Cards Grid */}
        <div className="protocol-grid">
          {phases.map((item, idx) => (
            <div
              key={idx}
              className="protocol-card"
              data-aos="fade-up"
              data-aos-delay={(idx + 1) * 100}
            >
              <div>
                <div className="protocol-top">
                  <span className="protocol-phase-badge">{item.phase}</span>
                  <div className="protocol-icon" aria-hidden="true">
                    {item.icon}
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
          ))}
        </div>
      </div>
    </section>
  );
}
