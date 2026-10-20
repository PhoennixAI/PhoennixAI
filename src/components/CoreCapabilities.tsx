'use client';

import React, { useState, useEffect } from 'react';
import { Target, Cpu, GitFork, BarChart3, Terminal as TerminalIcon } from 'lucide-react';

export default function CoreCapabilities() {
  const [terminalLineIndex, setTerminalLineIndex] = useState(2);

  // Subtle terminal animation simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setTerminalLineIndex((prev) => (prev >= 3 ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="capabilities" className="section-wrapper" aria-label="Core Capabilities">
      <div className="container">
        {/* Section Header */}
        <div className="section-header-centered" data-aos="fade-up">
          <h2 className="section-title">CORE CAPABILITIES</h2>
          <p className="section-subtitle">
            Precision-engineered artificial intelligence services built to automate high-stakes enterprise workflows and unlock hidden operational yield.
          </p>
        </div>

        {/* 2x2 Grid of Capabilities */}
        <div className="capabilities-grid">
          {/* Card 1: AI Transformation Strategy */}
          <div
            className="cap-card has-cube-bg"
            data-aos="fade-up"
            data-aos-delay="100"
          >
            {/* Background Cubes Pattern from public/abstract-cubes.png */}
            <div
              className="cap-cubes-bg"
              style={{ backgroundImage: "url('/abstract-cubes.png')" }}
              aria-hidden="true"
            />

            <div>
              <div className="cap-card-top">
                <div className="cap-icon-box" aria-hidden="true">
                  <Target size={22} />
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

            {/* Bottom 3 Phases */}
            <div className="cap-phases-row">
              <div className="cap-phase-item">
                <span className="cap-phase-title">PHASE 01</span>
                <span className="cap-phase-desc">FEASIBILITY AUDIT</span>
              </div>
              <div className="cap-phase-item">
                <span className="cap-phase-title">PHASE 02</span>
                <span className="cap-phase-desc">CUSTOM PROTOTYPING</span>
              </div>
              <div className="cap-phase-item">
                <span className="cap-phase-title">PHASE 03</span>
                <span className="cap-phase-desc">SCALE INTEGRATION</span>
              </div>
            </div>
          </div>

          {/* Card 2: Intelligent Workflows */}
          <div
            className="cap-card"
            data-aos="fade-up"
            data-aos-delay="200"
          >
            <div>
              <div className="cap-card-top">
                <div className="cap-icon-box" aria-hidden="true">
                  <Cpu size={22} />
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

            {/* Bottom Big Metric */}
            <div className="cap-big-stat-box">
              <div className="cap-big-stat-number">94.2%</div>
              <div className="cap-big-stat-label">Avg. Manual Overhead Reduction</div>
            </div>
          </div>

          {/* Card 3: Custom LLM Systems */}
          <div
            className="cap-card"
            data-aos="fade-up"
            data-aos-delay="300"
          >
            <div>
              <div className="cap-card-top">
                <div className="cap-icon-box" aria-hidden="true">
                  <GitFork size={22} />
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
              <div className="terminal-header">
                <div className="terminal-dots">
                  <span className="terminal-dot" />
                  <span className="terminal-dot" />
                  <span className="terminal-dot" />
                </div>
                <span>&gt;_ phx-model-compiler</span>
              </div>

              <div>
                <div className="terminal-line">
                  <span className="terminal-prompt">$</span>
                  <span>phx optimize --target=private-vpc</span>
                </div>
                <div className="terminal-line" style={{ color: '#8b949e' }}>
                  <span>·</span>
                  <span>Loading proprietary dataset (8.4GB)...</span>
                </div>
                <div className="terminal-line">
                  <span>·</span>
                  <span>
                    Deploying safe guardrails:{' '}
                    <span className="terminal-success">SUCCESS [0.04ms]</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Rigorous Data Intelligence */}
          <div
            className="cap-card"
            data-aos="fade-up"
            data-aos-delay="400"
          >
            <div>
              <div className="cap-card-top">
                <div className="cap-icon-box" aria-hidden="true">
                  <BarChart3 size={22} />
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
                <span className="dot" style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--primary-olive)', display: 'inline-block' }} />
                REAL-TIME VECTOR INGESTION
              </div>

              <svg
                className="vector-chart-svg"
                viewBox="0 0 320 80"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="vectorGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(171, 169, 68, 0.45)" />
                    <stop offset="100%" stopColor="rgba(171, 169, 68, 0.02)" />
                  </linearGradient>
                </defs>
                {/* Smooth Area Path */}
                <path
                  d="M 0 55 Q 40 45, 80 30 T 160 25 T 240 50 T 320 28 L 320 80 L 0 80 Z"
                  fill="url(#vectorGrad)"
                />
                {/* Line Path */}
                <path
                  d="M 0 55 Q 40 45, 80 30 T 160 25 T 240 50 T 320 28"
                  fill="none"
                  stroke="rgba(171, 169, 68, 0.9)"
                  strokeWidth="2"
                />
                {/* Data Points */}
                <circle cx="80" cy="30" r="3" fill="#ffffff" stroke="rgba(171, 169, 68, 1)" strokeWidth="2" />
                <circle cx="160" cy="25" r="3.5" fill="var(--primary-olive)" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx="240" cy="50" r="3" fill="#ffffff" stroke="rgba(171, 169, 68, 1)" strokeWidth="2" />
                <circle cx="310" cy="30" r="3" fill="var(--primary-olive)" />
              </svg>

              <div className="vector-chart-footer">
                <span>08:00 UTC</span>
                <span>1,280 QPS</span>
                <span style={{ color: '#16a34a', fontWeight: 600 }}>ACTIVE</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
