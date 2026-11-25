'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Mail, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sent'>('idle');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to process recovery request.');
        setIsSubmitting(false);
        return;
      }

      setMessage(data.message);
      setStatus('sent');
    } catch {
      setError('Network error communicating with server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="admin-auth-page">
      <div className="admin-auth-brand">
        <Image
          src="/logo.png"
          alt="PhoennixAI"
          width={152}
          height={48}
          priority
          style={{ objectFit: 'contain', height: '40px', width: 'auto' }}
        />
        <div className="admin-auth-pill">
          <span className="dot" />
          CREDENTIAL RECOVERY
        </div>
      </div>

      <section className="admin-auth-card" aria-labelledby="admin-forgot-heading">
        <h1 id="admin-forgot-heading" className="admin-auth-title">
          FORGOT PASSPHRASE
        </h1>
        <p className="admin-auth-subtitle">
          Enter your administrator email address to receive a time-limited Resend recovery link.
        </p>

        {status === 'sent' ? (
          <div className="admin-form">
            <div className="admin-alert admin-alert-success" role="status">
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{message}</span>
            </div>
            <Link href="/admin/login" className="admin-btn-primary" style={{ textDecoration: 'none' }}>
              Return to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="admin-form">
            {error && (
              <div className="admin-alert admin-alert-error" role="alert">
                <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{error}</span>
              </div>
            )}

            <div className="admin-field">
              <label htmlFor="email" className="admin-label">
                ADMINISTRATOR EMAIL
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="send"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@phoennixai.com"
                className="admin-input"
              />
            </div>

            <button type="submit" disabled={isSubmitting} className="admin-btn-primary">
              <Mail size={15} />
              {isSubmitting ? 'DISPATCHING...' : 'Send Recovery Link'}
            </button>
          </form>
        )}
      </section>

      <Link href="/admin/login" className="admin-auth-back">
        ← BACK TO SIGN IN
      </Link>
    </main>
  );
}

