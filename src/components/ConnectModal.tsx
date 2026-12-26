'use client';

import React, { useState, useEffect } from 'react';
import { X, Send, CheckCircle2 } from 'lucide-react';

interface ConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: string;
}

export default function ConnectModal({ isOpen, onClose, initialTopic }: ConnectModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setSubmitted(false);
      if (initialTopic === 'Partners') {
        setMessage('Hello PhoennixAI team,\n\nI am interested in exploring partnership and integration programmes with your autonomous AI systems.');
      } else if (initialTopic === 'Careers') {
        setMessage('Hello PhoennixAI team,\n\nI would love to learn more about open roles and how your engineering team builds enterprise AI architectures.');
      } else {
        setMessage('');
      }
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, initialTopic]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'CONNECT',
          sourcePage: typeof window !== 'undefined' ? window.location.pathname : '/',
          topic: initialTopic,
          name,
          email,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || 'Could not send message. Please try again.');
        return;
      }
      setSubmitted(true);
    } catch {
      setSubmitError('Network error sending message.');
    } finally {
      setSubmitting(false);
    }
  };

  const getBadgeText = () => {
    if (initialTopic === 'Partners') return 'PARTNERSHIP PROGRAMME';
    if (initialTopic === 'Careers') return 'CAREERS & ROLES';
    return 'GET IN TOUCH';
  };

  const getHeadingText = () => {
    if (initialTopic === 'Partners') return 'PARTNER WITH US';
    if (initialTopic === 'Careers') return 'JOIN OUR TEAM';
    return "LET'S CONNECT";
  };

  const getSubtitleText = () => {
    if (initialTopic === 'Partners') {
      return 'Connect with our systems team to explore strategic enterprise partnerships, reseller alliances, and deployment programmes.';
    }
    if (initialTopic === 'Careers') {
      return 'We are always looking for exceptional AI systems architects, distributed systems engineers, and applied researchers.';
    }
    return 'Have questions about autonomous operations, private VPC deployment, or custom agent models? Drop our engineering leads a message.';
  };

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Let's Connect"
    >
      <div
        className="modal-content"
        style={{ maxWidth: '500px', padding: '36px 30px' }}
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
            <div style={{ marginBottom: '22px' }}>
              <div className="tag-badge" style={{ marginBottom: '10px' }}>
                <span className="dot" />
                {getBadgeText()}
              </div>
              <h2
                style={{
                  fontFamily: 'var(--font-agdasima)',
                  fontSize: '2.4rem',
                  lineHeight: '1.05',
                  color: 'var(--dark-charcoal)',
                }}
              >
                {getHeadingText()}
              </h2>
              <p
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '0.95rem',
                  color: 'var(--text-muted)',
                  marginTop: '6px',
                }}
              >
                {getSubtitleText()}
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
                  Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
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
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                  Message
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Tell us about your systems, stack, and current bottleneck..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '6px',
                    border: '1px solid rgba(61, 68, 71, 0.25)',
                    fontFamily: 'var(--font-serif)',
                    fontSize: '0.92rem',
                    resize: 'vertical',
                  }}
                />
              </div>

              {submitError && (
                <p style={{ color: '#9b1c1c', fontSize: '0.86rem', margin: 0 }}>{submitError}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary"
                style={{ width: '100%', marginTop: '6px', padding: '13px' }}
              >
                <Send size={16} />
                {submitting ? 'Sending...' : 'Send Inquiry'}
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
              MESSAGE TRANSMITTED
            </h3>

            <p
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1rem',
                color: 'var(--text-muted)',
                lineHeight: 1.6,
                maxWidth: '400px',
                margin: '0 auto 24px',
              }}
            >
              Thank you, <strong>{name}</strong>. Our engineering leads will respond within 48 standard hours at <strong>{email}</strong>.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="btn-primary"
              style={{ padding: '11px 28px' }}
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
