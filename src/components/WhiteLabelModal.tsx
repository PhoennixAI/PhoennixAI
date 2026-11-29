'use client';

import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';

interface WhiteLabelModalProps {
  isOpen: boolean;
  templateTitle: string | null;
  onClose: () => void;
}

export default function WhiteLabelModal({
  isOpen,
  templateTitle,
  onClose,
}: WhiteLabelModalProps) {
  const [workEmail, setWorkEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [timeline, setTimeline] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      const t = setTimeout(() => {
        setIsSubmitted(false);
        setIsSubmitting(false);
        setWorkEmail('');
        setCompanyName('');
        setTimeline('');
      }, 250);
      return () => clearTimeout(t);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen || !templateTitle) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/public/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'WHITE_LABEL',
          sourcePage: '/solutions-hub',
          templateTitle,
          workEmail,
          companyName,
          timeline,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || 'Unable to submit enquiry. Please try again.');
        return;
      }
      setIsSubmitted(true);
    } catch {
      setSubmitError('Network error submitting enquiry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="whitelabel-modal-title"
    >
      <div
        className="modal-content whitelabel-modal-content"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="whitelabel-close-btn"
          onClick={onClose}
          aria-label="Close licensing enquiry"
        >
          <X size={16} />
        </button>

        {isSubmitted ? (
          <div className="whitelabel-success-state">
            <div className="partner-success-circle">
              <Check size={30} strokeWidth={2.4} />
            </div>
            <div className="partner-success-badge">SUCCESS</div>
            <h2 className="whitelabel-success-title">REQUEST SUBMITTED</h2>
            <p className="whitelabel-success-desc">
              Thank you for enquiring about <strong>{templateTitle}</strong>. Our licensing team
              will send over documentation, source schema details, and commercial terms within 1
              business day.
            </p>
            <button
              type="button"
              className="whitelabel-submit-btn"
              onClick={onClose}
            >
              DONE
            </button>
          </div>
        ) : (
          <div className="whitelabel-modal-inner">
            <div className="whitelabel-eyebrow">LICENSING ENQUIRY</div>
            <h2 id="whitelabel-modal-title" className="whitelabel-title">
              {templateTitle}
            </h2>
            <p className="whitelabel-desc">
              Our white-label templates include native Revolut API hooks, fully documented source
              code, and deployment schemas. To purchase a commercial license or request custom
              branding configurations, please submit your company details below.
            </p>

            <form onSubmit={handleSubmit} className="whitelabel-form">
              <div className="whitelabel-field">
                <label htmlFor="wl-work-email" className="whitelabel-label">
                  WORK EMAIL <span className="req">*</span>
                </label>
                <input
                  id="wl-work-email"
                  type="email"
                  required
                  value={workEmail}
                  onChange={(e) => setWorkEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="whitelabel-underline-input"
                />
              </div>

              <div className="whitelabel-field">
                <label htmlFor="wl-company-name" className="whitelabel-label">
                  COMPANY NAME <span className="req">*</span>
                </label>
                <input
                  id="wl-company-name"
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Your company"
                  className="whitelabel-underline-input"
                />
              </div>

              <div className="whitelabel-field">
                <label htmlFor="wl-timeline" className="whitelabel-label">
                  ESTIMATED DEPLOYMENT TIMELINE <span className="req">*</span>
                </label>
                <select
                  id="wl-timeline"
                  required
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  className="whitelabel-underline-select"
                >
                  <option value="">Select a timeline</option>
                  <option value="Immediate (Within 2 weeks)">Immediate (Within 2 weeks)</option>
                  <option value="Short-term (1–2 months)">Short-term (1–2 months)</option>
                  <option value="Medium-term (3–6 months)">Medium-term (3–6 months)</option>
                  <option value="Exploratory / Evaluating">Exploratory / Evaluating</option>
                </select>
              </div>

              {submitError && (
                <p style={{ color: '#9b1c1c', fontSize: '0.86rem', margin: 0 }}>{submitError}</p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="whitelabel-submit-btn"
              >
                {isSubmitting ? 'SUBMITTING...' : 'SUBMIT REQUEST'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

