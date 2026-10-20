'use client';

import React from 'react';
import { Phone } from 'lucide-react';

interface CtaSectionProps {
  onOpenBooking: () => void;
}

export default function CtaSection({ onOpenBooking }: CtaSectionProps) {
  return (
    <section className="cta-banner-wrapper" aria-label="Call to action">
      <div className="container">
        <div
          className="cta-banner-card"
          data-aos="zoom-in"
          data-aos-duration="800"
        >
          <div
            className="cta-cubes-bg"
            style={{ backgroundImage: "url('/abstract-cubes.png')" }}
            aria-hidden="true"
          />

          <div className="cta-banner-content">
            <h2 className="cta-banner-title">Ready To Deploy Custom Intelligence?</h2>
            <p className="cta-banner-subtitle">Let&apos;s map your workflow</p>

            <button
              type="button"
              onClick={onOpenBooking}
              className="btn-primary"
              id="cta-book-call-btn"
              style={{ padding: '14px 30px', fontSize: '1rem' }}
            >
              <Phone size={18} />
              Book Intro Call
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
