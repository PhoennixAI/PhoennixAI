'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [lockSeconds, setLockSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockSeconds > 0) return;

    setError('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 429 && typeof data.retryAfterSeconds === 'number') {
          setLockSeconds(data.retryAfterSeconds);
        }
        setError(data.error || 'Authentication failed.');
        setIsSubmitting(false);
        return;
      }

      if (data.requiresTwoFactor) {
        router.push('/admin/2fa');
        return;
      }

      router.push('/admin/dashboard');
      router.refresh();
    } catch {
      setError('Network error communicating with authentication gateway.');
      setIsSubmitting(false);
    }
  };

  const formatCountdown = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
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
          ADMIN CONTROL GATEWAY
        </div>
      </div>

      <section className="admin-auth-card" aria-labelledby="admin-login-heading">
        <h1 id="admin-login-heading" className="admin-auth-title">
          ADMINISTRATOR SIGN IN
        </h1>
        <p className="admin-auth-subtitle">
          Enter authorized credentials to manage PhoennixAI content and inbound operations.
        </p>

        {error && (
          <div className="admin-alert admin-alert-error" role="alert" style={{ marginBottom: '18px' }}>
            <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <div>{error}</div>
              {lockSeconds > 0 && (
                <div
                  style={{
                    fontFamily: "'Fira Code', var(--font-mono)",
                    fontSize: '0.74rem',
                    marginTop: '4px',
                  }}
                >
                  RETRY WINDOW: {formatCountdown(lockSeconds)}
                </div>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="admin-form">
          <div className="admin-field">
            <label htmlFor="email" className="admin-label">
              WORK EMAIL
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              spellCheck={false}
              enterKeyHint="next"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@phoennixai.com"
              className="admin-input"
            />
          </div>

          <div className="admin-field">
            <div className="admin-label-row">
              <label htmlFor="current-password" className="admin-label">
                PASSPHRASE
              </label>
              <Link href="/admin/forgot-password" className="admin-inline-link">
                Forgot password?
              </Link>
            </div>
            <div className="admin-input-wrap">
              <input
                id="current-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                enterKeyHint="done"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter passphrase"
                className="admin-input admin-input-with-toggle"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="admin-pass-toggle"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || lockSeconds > 0}
            className="admin-btn-primary"
          >
            <Lock size={15} />
            {isSubmitting ? 'VERIFYING...' : 'Sign In'}
          </button>
        </form>

        <div className="admin-auth-footer">
          <ShieldCheck size={14} />
          <span>Brute-Force Shield</span>
          <span>•</span>
          <span>2FA Enforced</span>
          <span>•</span>
          <span>Invite-Only Access</span>
        </div>
      </section>

      <Link href="/" className="admin-auth-back">
        ← RETURN TO PUBLIC WEBSITE
      </Link>
    </main>
  );
}

