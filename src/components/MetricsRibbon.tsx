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
      <div className="container">
        <div
          className="metrics-ribbon-container"
          data-aos="fade-up"
          data-aos-duration="700"
        >
          {/* Left Wing */}
          <svg
            className="metrics-wing metrics-wing-left"
            viewBox="0 0 220 85"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="oliveWingLeft" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ada946" />
                <stop offset="65%" stopColor="#b5b24c" />
                <stop offset="100%" stopColor="#c2c07a" />
              </linearGradient>
            </defs>
            <path
              d="M 0,0 L 220,0 C 145,3 84,20 84,42.5 C 84,65 145,82 220,85 L 0,85 Z"
              fill="url(#oliveWingLeft)"
            />
          </svg>

          {/* Center Stats Grid */}
          <div className="metrics-stats-grid">
            {metrics.map((item, idx) => (
              <div key={idx} className="metric-stat-item">
                <span className="metric-stat-number">{item.number}</span>
                <span className="metric-stat-label">{item.label}</span>
              </div>
            ))}
          </div>

          {/* Right Wing */}
          <svg
            className="metrics-wing metrics-wing-right"
            viewBox="0 0 220 85"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="oliveWingRight" x1="100%" y1="0%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#ada946" />
                <stop offset="65%" stopColor="#b5b24c" />
                <stop offset="100%" stopColor="#c2c07a" />
              </linearGradient>
            </defs>
            <path
              d="M 220,0 L 0,0 C 75,3 136,20 136,42.5 C 136,65 75,82 0,85 L 220,85 Z"
              fill="url(#oliveWingRight)"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}
