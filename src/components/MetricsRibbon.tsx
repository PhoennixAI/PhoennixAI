'use client';

import React from 'react';

interface MetricItem {
  number: string;
  label: string;
  sublabel?: string;
}

const metrics: MetricItem[] = [
  {
    number: '99.9%',
    label: 'Uptime SLA',
    sublabel: 'Enterprise high-availability architecture',
  },
  {
    number: '10X+',
    label: 'Average ROI',
    sublabel: 'Measured across quarterly operations yield',
  },
  {
    number: '24/7',
    label: 'Auto-pilot operations',
    sublabel: 'Zero-human latency night & day coverage',
  },
];

export default function MetricsRibbon() {
  return (
    <section className="metrics-ribbon-section" aria-label="Key Performance Metrics">
      <div className="container">
        <div
          className="metrics-ribbon-container"
          data-aos="zoom-in"
          data-aos-duration="800"
        >
          <div className="metrics-ribbon-inner-mask" />

          {metrics.map((item, idx) => (
            <div key={idx} className="metric-stat-item">
              <span className="metric-stat-number">{item.number}</span>
              <span className="metric-stat-label">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
