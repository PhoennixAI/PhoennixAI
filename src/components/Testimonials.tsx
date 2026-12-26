'use client';

import React, { useEffect, useState } from 'react';
import { DEFAULT_TESTIMONIALS, type TestimonialItem } from '@/data/testimonials';

export default function Testimonials() {
  const [items, setItems] = useState<TestimonialItem[]>(DEFAULT_TESTIMONIALS);
  const [hasLoadedCms, setHasLoadedCms] = useState(false);

  useEffect(() => {
    fetch('/api/public/content?type=testimonials')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.items)) {
          setItems(data.items);
          setHasLoadedCms(true);
        }
      })
      .catch(() => {
        // Retain static defaults fallback
      });
  }, []);

  if (hasLoadedCms && items.length === 0) {
    return null;
  }

  return (
    <section
      id="testimonials"
      className="testimonials-section"
      aria-labelledby="testimonials-heading"
    >
      <div className="container">
        <div className="section-header-centered" data-aos="fade-up">
          <div className="testimonials-badge">
            <span className="dot" aria-hidden="true" />
            <span>TESTIMONIALS</span>
          </div>

          <h2 id="testimonials-heading" className="section-title">
            WHAT OUR CLIENTS SAY
          </h2>

          <p className="section-subtitle testimonials-subtitle">
            Hear from the teams who replaced manual oversight with AI workflows that run
            around the clock.
          </p>
        </div>

        <div className="testimonials-grid">
          {items.map((item, idx) => (
            <article
              key={item.id}
              className="testimonial-card"
              data-aos="fade-up"
              data-aos-delay={(idx + 1) * 80}
            >
              <div>
                <svg
                  width="22"
                  height="16"
                  viewBox="0 0 22 16"
                  fill="none"
                  className="testimonial-quote-mark"
                  aria-hidden="true"
                >
                  <path
                    d="M0 15.2V8.8C0 4.05 2.45 1.15 7.35 0.1L8.4 2.55C5.75 3.35 4.35 5.15 4.2 7.9H8.3V15.2H0ZM12.8 15.2V8.8C12.8 4.05 15.25 1.15 20.15 0.1L21.2 2.55C18.55 3.35 17.15 5.15 17 7.9H21.1V15.2H12.8Z"
                    fill="currentColor"
                  />
                </svg>

                <p className="testimonial-quote">{item.quote}</p>
              </div>

              <div className="testimonial-footer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.avatarUrl}
                  alt={item.name}
                  className="testimonial-avatar"
                />
                <div>
                  <div className="testimonial-author-name">{item.name}</div>
                  <div className="testimonial-author-role">{item.role}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
