'use client';

import React from 'react';
import { Phone, ArrowRight } from 'lucide-react';

interface HeroProps {
  onOpenBooking: () => void;
  onOpenDemo: () => void;
}

export default function Hero({ onOpenBooking, onOpenDemo }: HeroProps) {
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
            {/* Map Viewport with Animated World Map Video */}
            <div className="hud-video-frame">
              <video
                autoPlay
                muted
                loop
                width={560}
                height={441}
                playsInline
                preload="auto"
                className="hud-map-image"
              >
                <source src="/world-map.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
