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
          <div className="partner-cta-content">
            <h2 className="partner-cta-title" style={{ color:"#556970" }}>Ready To Deploy Custom Intelligence?</h2>
            <p className="partner-cta-subtitle" style={{ color:"#556970"}}>Let&apos;s map your workflow</p>

            <button
              type="button"
              onClick={onOpenBooking}
              className="partner-cta-btn"
              id="cta-book-call-btn"
              style={{ paddingLeft: '20px', paddingTop: '14px', paddingBottom: '14px' }}
            >
              <Phone size={28} style={{padding:" 0px 10px 0 0"}}/>
              Book Intro Call
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
