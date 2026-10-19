'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Phone, ArrowRight, Activity, ShieldCheck, Zap } from 'lucide-react';

interface HeroProps {
  onOpenBooking: () => void;
  onOpenDemo: () => void;
}

interface MapNode {
  id: string;
  name: string;
  left: string;
  top: string;
  latency: string;
  status: string;
}

const mapNodes: MapNode[] = [
  { id: 'us-west', name: 'US-West (SF/Oregon)', left: '13.5%', top: '44%', latency: '12ms', status: 'Optimal' },
  { id: 'europe', name: 'EU-Central (Frankfurt)', left: '47.5%', top: '37%', latency: '18ms', status: 'Optimal' },
  { id: 'middle-east', name: 'ME-South (Dubai)', left: '61.8%', top: '50.5%', latency: '24ms', status: 'Optimal' },
  { id: 'asia-east', name: 'AP-East (Tokyo)', left: '87.2%', top: '45%', latency: '28ms', status: 'Optimal' },
  { id: 'africa', name: 'AF-South (Cape Town)', left: '52%', top: '73.5%', latency: '34ms', status: 'Optimal' },
  { id: 'sa-east', name: 'SA-East (São Paulo)', left: '33%', top: '70%', latency: '22ms', status: 'Optimal' },
  { id: 'asia-se', name: 'AP-SE (Singapore)', left: '77.5%', top: '60.5%', latency: '19ms', status: 'Optimal' },
  { id: 'nordic', name: 'EU-North (Stockholm)', left: '49.5%', top: '18.5%', latency: '15ms', status: 'Optimal' },
];

export default function Hero({ onOpenBooking, onOpenDemo }: HeroProps) {
  const [activeTooltip, setActiveTooltip] = useState<MapNode | null>(null);

  return (
    <section id="hero" className="hero-section">
      <div className="hero-cubes-overlay" />

      <div className="container">
        <div className="hero-grid">
          {/* Left Column: Headline and CTAs */}
          <div className="hero-content" data-aos="fade-right" data-aos-duration="800">
            <div>
              <div className="tag-badge">
                <span className="dot" />
                OPERATIONAL INTELLIGENCE SYSTEM
              </div>
            </div>

            <h1 className="hero-title">
              SCALE YOUR OPERATIONS<br />
              WITH <span className="highlight-olive">AI PRECISION</span>
            </h1>

            <p className="hero-subtitle">
              Eliminate administrative bottlenecks and manual oversight. We engineer custom autonomous AI workflows that run 24/7, delivering measurable efficiency gains and guaranteed operational velocity.
            </p>

            <div className="hero-cta-group">
              <button
                type="button"
                onClick={onOpenBooking}
                className="btn-primary"
                id="hero-book-call-btn"
              >
                <Phone size={17} />
                Book Intro Call
              </button>

              <button
                type="button"
                onClick={onOpenDemo}
                className="btn-outline"
                id="hero-watch-demo-btn"
              >
                Watch Live Demo
                <ArrowRight size={17} />
              </button>
            </div>
          </div>

          {/* Right Column: Operations Control HUD Panel */}
          <div
            id="control-hud"
            className="hud-panel"
            data-aos="fade-left"
            data-aos-duration="900"
            data-aos-delay="150"
          >
            {/* Top Bar */}
            <div className="hud-topbar">
              <div className="hud-control-label">
                <span className="dot" />
                OPERATIONS CONTROL
              </div>
              <div className="hud-version-label">
                PHOENIX_CORE • V2.0
              </div>
            </div>

            {/* Map Viewport */}
            <div className="hud-map-viewport">
              {/* Corner crosshairs */}
              <span className="map-crosshair crosshair-tl">+</span>
              <span className="map-crosshair crosshair-tr">+</span>
              <span className="map-crosshair crosshair-bl">+</span>
              <span className="map-crosshair crosshair-br">+</span>

              {/* Dotted World Map Base */}
              <Image
                src="/world-map.png"
                alt="Global Operations Node Mesh Map"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 550px"
                className="hud-map-image"
              />

              {/* Radar Nodes */}
              {mapNodes.map((node) => (
                <div
                  key={node.id}
                  className="radar-node"
                  style={{ left: node.left, top: node.top }}
                  onMouseEnter={() => setActiveTooltip(node)}
                  onMouseLeave={() => setActiveTooltip(null)}
                  title={`${node.name} - Latency: ${node.latency}`}
                >
                  <div className="radar-center-dot" />
                  <div className="radar-ring" />
                  <div className="radar-ring" />
                  <div className="radar-ring" />
                </div>
              ))}

              {/* Metric Overlays from original design */}
              {/* 1. US West Coast: 90% THROUGHPUT */}
              <div
                className="hud-metric-pill"
                style={{ left: '8%', top: '44%' }}
              >
                <div className="hud-metric-val">90%</div>
                <div className="hud-metric-lbl">THROUGHPUT</div>
              </div>

              {/* 2. South America: Purple pin 'P' */}
              <div
                className="hud-purple-pin"
                style={{ left: '33%', top: '61%' }}
                title="Primary Orchestration Hub - São Paulo"
              >
                <span>P</span>
              </div>

              {/* 3. Africa / Middle East: 50% CAPACITY */}
              <div
                className="hud-metric-pill"
                style={{ left: '56%', top: '58%' }}
              >
                <div className="hud-metric-val">50%</div>
                <div className="hud-metric-lbl">CAPACITY</div>
              </div>

              {/* 4. East Asia: 30% LATENCY */}
              <div
                className="hud-metric-pill"
                style={{ left: '87%', top: '48%' }}
              >
                <div className="hud-metric-val">30%</div>
                <div className="hud-metric-lbl">LATENCY</div>
              </div>

              {/* Interactive Tooltip on hover */}
              {activeTooltip && (
                <div
                  style={{
                    position: 'absolute',
                    left: activeTooltip.left,
                    top: activeTooltip.top,
                    transform: 'translate(-50%, -130%)',
                    background: '#12181d',
                    color: '#ffffff',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    fontSize: '0.72rem',
                    fontFamily: 'var(--font-mono)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                    zIndex: 50,
                    pointerEvents: 'none',
                    whiteSpace: 'nowrap',
                    border: '1px solid rgba(171, 169, 68, 0.4)',
                  }}
                >
                  <div style={{ fontWeight: 600, color: 'var(--primary-olive)' }}>
                    {activeTooltip.name}
                  </div>
                  <div style={{ color: '#a0aec0', marginTop: '2px' }}>
                    Status: <span style={{ color: '#4ade80' }}>{activeTooltip.status}</span> | Latency: {activeTooltip.latency}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Bar */}
            <div className="hud-bottombar">
              <span
                style={{
                  display: 'inline-block',
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-olive)',
                  marginRight: '8px',
                  boxShadow: '0 0 6px rgba(171, 169, 68, 0.9)',
                }}
              />
              AGENT MESH • 8 NODES LIVE
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
