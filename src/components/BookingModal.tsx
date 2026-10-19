'use client';

import React, { useState, useEffect } from 'react';
import { X, Calendar, CheckCircle2, PhoneCall, Shield } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingModal({ isOpen, onClose }: BookingModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    focusArea: 'Intelligent Workflows',
    date: '2026-10-22',
    time: '14:00',
  });

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setSubmitted(false);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Book Intro Call"
    >
      <div
        className="modal-content"
        style={{ maxWidth: '580px', padding: '36px 32px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="modal-close-btn"
          aria-label="Close dialog"
        >
          <X size={18} />
        </button>

        {!submitted ? (
          <div>
            <div style={{ marginBottom: '24px' }}>
              <div className="tag-badge" style={{ marginBottom: '12px' }}>
                <span className="dot" />
                DISCOVERY CONSULTATION
              </div>
              <h2
                style={{
                  fontFamily: 'var(--font-agdasima)',
                  fontSize: '2.4rem',
                  lineHeight: '1.05',
                  color: 'var(--dark-charcoal)',
                }}
              >
                SCHEDULE AN INTRO CALL
              </h2>
              <p
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '0.95rem',
                  color: 'var(--text-muted)',
                  marginTop: '6px',
                }}
              >
                Connect with our principal AI systems engineers to evaluate your operational architecture and identify immediate high-yield automation targets.
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.72rem',
                      color: 'var(--dark-slate)',
                      marginBottom: '6px',
                      textTransform: 'uppercase',
                    }}
                  >
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Alex Wright"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '6px',
                      border: '1px solid rgba(61, 68, 71, 0.25)',
                      fontFamily: 'var(--font-serif)',
                      fontSize: '0.92rem',
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.72rem',
                      color: 'var(--dark-slate)',
                      marginBottom: '6px',
                      textTransform: 'uppercase',
                    }}
                  >
                    Work Email
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="alex@enterprise.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '6px',
                      border: '1px solid rgba(61, 68, 71, 0.25)',
                      fontFamily: 'var(--font-serif)',
                      fontSize: '0.92rem',
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    color: 'var(--dark-slate)',
                    marginBottom: '6px',
                    textTransform: 'uppercase',
                  }}
                >
                  Company Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Acme Global Industries"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '6px',
                    border: '1px solid rgba(61, 68, 71, 0.25)',
                    fontFamily: 'var(--font-serif)',
                    fontSize: '0.92rem',
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    color: 'var(--dark-slate)',
                    marginBottom: '6px',
                    textTransform: 'uppercase',
                  }}
                >
                  Primary Focus Area
                </label>
                <select
                  value={formData.focusArea}
                  onChange={(e) => setFormData({ ...formData, focusArea: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '6px',
                    border: '1px solid rgba(61, 68, 71, 0.25)',
                    fontFamily: 'var(--font-serif)',
                    fontSize: '0.92rem',
                    backgroundColor: '#ffffff',
                  }}
                >
                  <option value="AI Transformation Strategy">AI Transformation Strategy</option>
                  <option value="Intelligent Workflows">Intelligent Workflows (Agent Loops)</option>
                  <option value="Custom LLM Systems">Custom LLM Systems (Private VPC)</option>
                  <option value="Rigorous Data Intelligence">Rigorous Data Intelligence &amp; Vectors</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.72rem',
                      color: 'var(--dark-slate)',
                      marginBottom: '6px',
                      textTransform: 'uppercase',
                    }}
                  >
                    Target Date
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '6px',
                      border: '1px solid rgba(61, 68, 71, 0.25)',
                      fontFamily: 'var(--font-serif)',
                      fontSize: '0.92rem',
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.72rem',
                      color: 'var(--dark-slate)',
                      marginBottom: '6px',
                      textTransform: 'uppercase',
                    }}
                  >
                    Target Time Slot (UK Time)
                  </label>
                  <select
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '6px',
                      border: '1px solid rgba(61, 68, 71, 0.25)',
                      fontFamily: 'var(--font-serif)',
                      fontSize: '0.92rem',
                      backgroundColor: '#ffffff',
                    }}
                  >
                    <option value="09:00">09:00 - 09:45 AM</option>
                    <option value="11:30">11:30 - 12:15 PM</option>
                    <option value="14:00">14:00 - 14:45 PM</option>
                    <option value="16:30">16:30 - 17:15 PM</option>
                  </select>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontFamily: 'var(--font-serif)',
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)',
                  marginTop: '4px',
                }}
              >
                <Shield size={14} style={{ color: 'var(--primary-olive)', flexShrink: 0 }} />
                <span>Zero data retention. Protected under standard enterprise mutual NDA.</span>
              </div>

              <button
                type="submit"
                className="btn-primary"
                style={{ width: '100%', marginTop: '8px', padding: '14px' }}
              >
                <PhoneCall size={18} />
                Confirm Consultation Booking
              </button>
            </form>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '30px 10px' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'rgba(171, 169, 68, 0.15)',
                color: 'var(--primary-olive)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
              }}
            >
              <CheckCircle2 size={36} />
            </div>

            <h3
              style={{
                fontFamily: 'var(--font-agdasima)',
                fontSize: '2.4rem',
                color: 'var(--dark-charcoal)',
                marginBottom: '10px',
              }}
            >
              CALL CONFIRMED
            </h3>

            <p
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1rem',
                color: 'var(--text-muted)',
                lineHeight: 1.6,
                maxWidth: '420px',
                margin: '0 auto 24px',
              }}
            >
              Thank you, <strong>{formData.name}</strong>. A calendar invite and diagnostic pre-brief have been dispatched to <strong>{formData.email}</strong>.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="btn-primary"
              style={{ padding: '11px 28px' }}
            >
              Return to Site
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
