'use client';

import React from 'react';
import { Leaf, Cpu, GitFork, LineChart, Compass } from 'lucide-react';

export default function CoreCapabilities() {
  return (
    <section id="capabilities" className="section-wrapper" aria-label="Core Capabilities">
      <div className="container capabilities-container">
        {/* Section Header */}
        <div className="section-header-centered" data-aos="fade-up">
          <h2 className="section-title">CORE CAPABILITIES</h2>
          <p className="section-subtitle">
            Precision-engineered artificial intelligence services built to automate high-stakes enterprise workflows and unlock hidden operational yield.
          </p>
        </div>

        {/* Bento 2x2 Grid of Capabilities */}
        <div className="capabilities-bento">
          {/* Row 1: AI Transformation Strategy (709px) & Intelligent Workflows (547px) */}
          <div className="cap-bento-row cap-row-1">
            {/* Card 1: AI Transformation Strategy */}
            <div
              className="cap-card cap-card-strategy"
              data-aos="fade-up"
              data-aos-delay="100"
            >
              <div>
                <div className="cap-card-top">
                  <div className="cap-icon-box" aria-hidden="true">
                    <Compass size={20} />
                  </div>
                  <span className="cap-category-tag">STRATEGY</span>
                </div>

                <div className="cap-card-body">
                  <h3 className="cap-card-title">AI Transformation Strategy</h3>
                  <p className="cap-card-desc">
                    We design high-impact operational roadmaps, matching your key performance indicators with state-of-the-art LLM capabilities. From feasibility assessments to rigorous risk mitigation frameworks.
                  </p>
                </div>
              </div>

              {/* Bottom 3 Phases Pill Box */}
              <div className="cap-phases-box">
                <div className="cap-phase-item">
                  <span className="cap-phase-step">PHASE 01</span>
                  <span className="cap-phase-name">FEASIBILITY AUDIT</span>
                </div>
                <div className="cap-phase-divider" />
                <div className="cap-phase-item">
                  <span className="cap-phase-step">PHASE 02</span>
                  <span className="cap-phase-name">CUSTOM PROTOTYPING</span>
                </div>
                <div className="cap-phase-divider" />
                <div className="cap-phase-item">
                  <span className="cap-phase-step">PHASE 03</span>
                  <span className="cap-phase-name">SCALE INTEGRATION</span>
                </div>
              </div>
            </div>

            {/* Card 2: Intelligent Workflows */}
            <div
              className="cap-card cap-card-workflows"
              data-aos="fade-up"
              data-aos-delay="200"
            >
              <div>
                <div className="cap-card-top">
                  <div className="cap-icon-box" aria-hidden="true">
                    <Cpu size={20} />
                  </div>
                  <span className="cap-category-tag">AUTOMATION</span>
                </div>

                <div className="cap-card-body">
                  <h3 className="cap-card-title">Intelligent Workflows</h3>
                  <p className="cap-card-desc">
                    Replace manual logic chains with autonomous agent loops that execute, verify, and self-correct with absolute precision.
                  </p>
                </div>
              </div>

              <div>
                <div className="cap-workflows-divider" />
                <div className="cap-big-stat-number" style={{ fontFamily: 'Agdasima' }}>94.2%</div>
                <div className="cap-big-stat-label">Avg. Manual Overhead Reduction</div>
              </div>
            </div>
          </div>

          {/* Row 2: Custom LLM Systems (547px) & Rigorous Data Intelligence (709px) */}
          <div className="cap-bento-row cap-row-2">
            {/* Card 3: Custom LLM Systems */}
            <div
              className="cap-card cap-card-llm"
              data-aos="fade-up"
              data-aos-delay="300"
            >
              <div>
                <div className="cap-card-top">
                  <div className="cap-icon-box" aria-hidden="true">
                    <GitFork size={20} />
                  </div>
                  <span className="cap-category-tag">INTEGRATION</span>
                </div>

                <div className="cap-card-body">
                  <h3 className="cap-card-title">Custom LLM Systems</h3>
                  <p className="cap-card-desc">
                    Deploy proprietary models fine-tuned on your unique operational data, secure inside your private cloud environment.
                  </p>
                </div>
              </div>

              {/* Terminal Window Mockup */}
              <div className="terminal-window" aria-label="Terminal output snippet">
                <div className="terminal-title-header">&gt;_ phx-model-compiler</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div>
                    <span style={{ color: '#4ade80', marginRight: '8px' }}>$</span>
                    <span style={{ color: '#e6edf3' }}>phx optimize --target=private-vpc</span>
                  </div>
                  <div style={{ color: '#7d8b99' }}>
                    <span style={{ marginRight: '6px' }}>›</span>
                    Loading proprietary dataset (8.4GB)...
                  </div>
                  <div style={{ color: '#7d8b99' }}>
                    <span style={{ marginRight: '6px' }}>›</span>
                    Deploying safe guardrails:{' '}
                    <span style={{ color: '#d4cf60', fontWeight: 600 }}>SUCCESS [0.04ms]</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 4: Rigorous Data Intelligence */}
            <div
              className="cap-card cap-card-data"
              data-aos="fade-up"
              data-aos-delay="400"
            >
              <div>
                <div className="cap-card-top">
                  <div className="cap-icon-box" aria-hidden="true">
                    <LineChart size={20} />
                  </div>
                  <span className="cap-category-tag">INTELLIGENCE</span>
                </div>

                <div className="cap-card-body">
                  <h3 className="cap-card-title">Rigorous Data Intelligence</h3>
                  <p className="cap-card-desc">
                    Transform unstructured enterprise data into deterministic, action-ready intelligence vectors. Spot anomalies, predict bottlenecks, and synthesize real-time decisions.
                  </p>
                </div>
              </div>

              {/* Vector Ingestion Real-time Wave Graph */}
              <div className="vector-chart-window" aria-label="Vector ingestion graph">
                <div className="vector-chart-header">
                  <span
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: 'var(--primary-olive)',
                      display: 'inline-block',
                    }}
                  />
                  REAL-TIME VECTOR INGESTION
                </div>

                <svg
                  className="vector-chart-svg"
                  viewBox="0 0 480 85"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="vectorGrad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(190, 185, 75, 0.35)" />
                      <stop offset="100%" stopColor="rgba(190, 185, 75, 0.02)" />
                    </linearGradient>
                  </defs>
                  {/* Smooth Area Path */}
                  <path
                    d="M 0 65 C 60 65, 90 26, 140 26 C 190 26, 220 55, 260 55 C 300 55, 330 20, 380 20 C 430 20, 450 32, 480 32 L 480 85 L 0 85 Z"
                    fill="url(#vectorGrad2)"
                  />
                  {/* Line Path */}
                  <path
                    d="M 0 65 C 60 65, 90 26, 140 26 C 190 26, 220 55, 260 55 C 300 55, 330 20, 380 20 C 430 20, 450 32, 480 32"
                    fill="none"
                    stroke="#a39f3c"
                    strokeWidth="1.8"
                  />
                  {/* Key Nodes matching attached design */}
                  <circle cx="140" cy="26" r="3.5" fill="#9ca03e" />
                  <circle cx="260" cy="55" r="3" fill="#9ca03e" />
                  <circle cx="380" cy="20" r="3.5" fill="#9ca03e" />
                  <circle cx="476" cy="32" r="3.5" fill="#1a1e20" />
                </svg>

                <div className="vector-chart-footer">
                  <span>00:00 UTC</span>
                  <span>1,200 QPS</span>
                  <span style={{ color: '#8b9296' }}>ACTIVE</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
