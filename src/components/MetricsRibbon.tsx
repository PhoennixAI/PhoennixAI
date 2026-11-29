'use client';

import React from 'react';

interface MetricItem {
  number: string;
  label: string;
}

const metrics: MetricItem[] = [
  {
    number: '99.9%',
    label: 'Uptime SLA',
  },
  {
    number: '10X+',
    label: 'Average ROI',
  },
  {
    number: '24/7',
    label: 'Auto-pilot operations',
  },
];

export default function MetricsRibbon() {
  return (
    <section className="metrics-ribbon-section" aria-label="Key Performance Metrics">
      {/* Full width end-to-end ribbon touching screen borders */}
      <div
        className="metrics-ribbon-fullwidth"
        data-aos="fade-up"
        data-aos-duration="700"
      >
        {/* Left Olive/Lemon Wing touching left edge */}
        <svg
          className="metrics-wing metrics-wing-left"
          viewBox="0 0 260 85"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="lemonWingLeft" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(171, 169, 68, 1)" />
              <stop offset="40%" stopColor="rgba(176, 174, 82, 0.98)" />
              <stop offset="75%" stopColor="rgba(196, 194, 127, 0.95)" />
              <stop offset="100%" stopColor="rgba(218, 217, 181, 0.88)" />
            </linearGradient>
          </defs>
          <path
            d="M 0,0 L 260,0 C 170,3 100,20 100,42.5 C 100,65 170,82 260,85 L 0,85 Z"
            fill="url(#lemonWingLeft)"
          />
        </svg>

        {/* Center Stats Grid surrounding 99.9%, 10X+, 24/7 */}
        <div className="metrics-stats-grid">
          {metrics.map((item, idx) => (
            <div key={idx} className="metric-stat-item">
              <span className="metric-stat-number">{item.number}</span>
              <span className="metric-stat-label">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Right Olive/Lemon Wing touching right edge */}
        <svg
          className="metrics-wing metrics-wing-right"
          viewBox="0 0 260 85"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="lemonWingRight" x1="100%" y1="0%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="rgba(171, 169, 68, 1)" />
              <stop offset="40%" stopColor="rgba(176, 174, 82, 0.98)" />
              <stop offset="75%" stopColor="rgba(196, 194, 127, 0.95)" />
              <stop offset="100%" stopColor="rgba(218, 217, 181, 0.88)" />
            </linearGradient>
          </defs>
          <path
            d="M 260,0 L 0,0 C 90,3 160,20 160,42.5 C 160,65 90,82 0,85 L 260,85 Z"
            fill="url(#lemonWingRight)"
          />
        </svg>
      </div>
    </section>
  );
}

