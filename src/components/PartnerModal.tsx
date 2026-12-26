'use client';

import React, { useState, useEffect } from 'react';
import { X, Check, ArrowRight } from 'lucide-react';

interface PartnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: string;
}

export default function PartnerModal({
  isOpen,
  onClose,
  initialType,
}: PartnerModalProps) {
  const [partnershipType, setPartnershipType] = useState('Technology Partner');
  const [orgName, setOrgName] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [primaryGoal, setPrimaryGoal] = useState('');
  const [existingClients, setExistingClients] = useState('');
  const [hearSource, setHearSource] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [referenceCode, setReferenceCode] = useState('PAR-2026-0148');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (initialType) {
      setPartnershipType(initialType);
    }
  }, [initialType]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      setTimeout(() => {
        setIsSubmitted(false);
        setIsSubmitting(false);
      }, 300);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/public/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'PARTNERSHIP',
          sourcePage: '/partners',
          orgName,
          partnershipType,
          companySize,
          primaryGoal,
          existingClients,
          hearSource,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || 'Could not submit application. Please try again.');
        return;
      }
      if (data.referenceCode) setReferenceCode(data.referenceCode);
      setIsSubmitted(true);
    } catch {
      setSubmitError('Network error while submitting application.');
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
      aria-labelledby="partner-modal-title"
    >
      <div
        className="modal-content partner-modal-content"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X size={20} />
        </button>

        {isSubmitted ? (
          /* Success Alert (Attachment 4) */
          <div className="partner-success-state">
            <div className="partner-success-circle">
              <Check size={32} strokeWidth={2.5} />
            </div>
            <div className="partner-success-badge">SUCCESS</div>
            <h2 className="partner-success-title">APPLICATION SUBMITTED</h2>
            <p className="partner-success-desc">
              Thank you for your interest in partnering with us. Your application has been received
              and is being reviewed by our team. We will respond within 2 business days.
            </p>
            <p className="partner-success-routing">
              Routed to <u>partners@phoennixai.com</u> · Ref: {referenceCode}
            </p>
            <button
              type="button"
              className="partner-done-btn"
              onClick={onClose}
            >
              Done
            </button>
          </div>
        ) : (
          /* Application Form (Attachment 3) */
          <div>
            <div className="partner-modal-header">
              <h2 id="partner-modal-title" className="partner-modal-title" style={{paddingTop:0, paddingBottom:0}}>
                Partner Application
              </h2>
            </div>

            <div className="partner-modal-body">
              {/* Left Column: What We Look For */}
              <div className="partner-modal-sidebar">
                <div>
                  <div className="partner-sidebar-tag">WHAT WE LOOK FOR</div>
                  <p className="partner-sidebar-intro">
                    We assess every application personally. We look for genuine complementarity —
                    partners who bring real value to founders, not just a logo on a page.
                  </p>

                  <div className="partner-criteria-list">
                    <div className="partner-criteria-item">
                      <div className="partner-criteria-check">
                        <Check size={13} strokeWidth={2.5} />
                      </div>
                      <span>
                        Aligned client base — you serve founders or ambitious businesses
                      </span>
                    </div>

                    <div className="partner-criteria-item">
                      <div className="partner-criteria-check">
                        <Check size={13} strokeWidth={2.5} />
                      </div>
                      <span>
                        Credible organisation — track record, references, or demonstrable traction
                      </span>
                    </div>

                    <div className="partner-criteria-item">
                      <div className="partner-criteria-check">
                        <Check size={13} strokeWidth={2.5} />
                      </div>
                      <span>
                        Clear intent — a specific reason for partnering, not just curiosity
                      </span>
                    </div>
                  </div>
                </div>

                <div className="partner-sidebar-timeline">
                  <div className="partner-sidebar-tag">TIMELINE</div>
                  <p className="partner-timeline-text">
                    Applications reviewed personally by Valerie Wilcox. You&apos;ll hear back within{' '}
                    <strong>2 business days.</strong>
                  </p>
                </div>
              </div>

              {/* Right Column: Form Fields */}
              <form onSubmit={handleSubmit} className="partner-modal-form">
                <div className="partner-form-header-tag">TELL US ABOUT YOUR ORGANISATION</div>

                <div className="partner-form-group">
                  <label className="partner-form-label">
                    ORGANISATION NAME <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder="e.g. Acme Consulting Ltd"
                    className="partner-input"
                  />
                </div>

                <div className="partner-form-group">
                  <label className="partner-form-label">
                    PARTNERSHIP TYPE <span className="req">*</span>
                  </label>
                  <select
                    required
                    value={partnershipType}
                    onChange={(e) => setPartnershipType(e.target.value)}
                    className="partner-select"
                  >
                    <option value="Technology Partner">Technology Partner</option>
                    <option value="Referral Partner">Referral Partner</option>
                    <option value="Delivery Partner">Delivery Partner</option>
                    <option value="Reseller Partner">Reseller Partner</option>
                  </select>
                </div>

                <div className="partner-form-group">
                  <label className="partner-form-label">
                    COMPANY SIZE <span className="req">*</span>
                  </label>
                  <select
                    required
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                    className="partner-select"
                  >
                    <option value="">Select company size</option>
                    <option value="1-10">1-10 employees</option>
                    <option value="11-50">11-50 employees</option>
                    <option value="51-200">51-200 employees</option>
                    <option value="201-500">201-500 employees</option>
                    <option value="500+">500+ employees</option>
                  </select>
                </div>

                <div className="partner-form-group">
                  <label className="partner-form-label">
                    PRIMARY GOAL FOR PARTNERING <span className="req">*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={primaryGoal}
                    onChange={(e) => setPrimaryGoal(e.target.value)}
                    placeholder="Describe what you're hoping to achieve through this partnership..."
                    className="partner-textarea"
                  />
                </div>

                <div className="partner-form-group">
                  <label className="partner-form-label">
                    EXISTING CLIENT BASE / INDUSTRY <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={existingClients}
                    onChange={(e) => setExistingClients(e.target.value)}
                    placeholder="e.g. SME accountants across the UK"
                    className="partner-input"
                  />
                </div>

                <div className="partner-form-group">
                  <label className="partner-form-label">
                    HOW DID YOU HEAR ABOUT US <span className="req">*</span>
                  </label>
                  <select
                    required
                    value={hearSource}
                    onChange={(e) => setHearSource(e.target.value)}
                    className="partner-select"
                  >
                    <option value="">Select source</option>
                    <option value="Referral / Word of mouth">Referral / Word of mouth</option>
                    <option value="LinkedIn / Social media">LinkedIn / Social media</option>
                    <option value="Search engine">Search engine</option>
                    <option value="Event / Conference">Event / Conference</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {submitError && (
                  <p style={{ color: '#9b1c1c', fontSize: '0.86rem', marginBottom: '10px' }}>
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="partner-submit-btn"
                >
                  {isSubmitting ? 'SUBMITTING...' : (
                    <>
                      SUBMIT APPLICATION <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
