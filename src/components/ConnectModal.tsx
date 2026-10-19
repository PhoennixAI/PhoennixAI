'use client';

import React, { useState, useEffect } from 'react';
import { X, Send, CheckCircle2 } from 'lucide-react';

interface ConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ConnectModal({ isOpen, onClose }: ConnectModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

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
                GET IN TOUCH
              </div>
              <h2
                style={{
                  fontFamily: 'var(--font-agdasima)',
                  fontSize: '2.4rem',
                  lineHeight: '1.05',
                  color: 'var(--dark-charcoal)',
                }}
              >
                LET&apos;S CONNECT
              </h2>
              <p
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '0.95rem',
                  color: 'var(--text-muted)',
                  marginTop: '6px',
                }}
              >
                Have questions about autonomous operations, private VPC deployment, or custom agent models? Drop our engineering leads a message.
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

              <button
                type="submit"
                className="btn-primary"
                style={{ width: '100%', marginTop: '6px', padding: '13px' }}
              >
                <Send size={16} />
                Send Inquiry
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
