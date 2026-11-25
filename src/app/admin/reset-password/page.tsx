'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Eye, EyeOff, Check, KeyRound, AlertTriangle } from 'lucide-react';

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token') || '';

  const [checking, setChecking] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [targetEmail, setTargetEmail] = useState('');
  const [tokenError, setTokenError] = useState('');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) {
      setTokenError('Recovery token missing from URL.');
      setChecking(false);
      return;
    }

    fetch(`/api/auth/reset-password?token=${encodeURIComponent(token)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.valid) {
          setTokenValid(true);
          setTargetEmail(data.email || '');
        } else {
          setTokenError(data.reason || 'Invalid or expired recovery link.');
        }
      })
      .catch(() => {
        setTokenError('Could not verify recovery token.');
      })
      .finally(() => setChecking(false));
  }, [token]);

  const rules = [
    { label: '12+ characters', met: password.length >= 12 },
    { label: 'Uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'Lowercase letter', met: /[a-z]/.test(password) },
    { label: 'Number', met: /[0-9]/.test(password) },
    { label: 'Special symbol', met: /[^A-Za-z0-9]/.test(password) },
    { label: 'Passphrases match', met: password.length > 0 && password === confirmPassword },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setSubmitError('Passphrases do not match.');
      return;
    }
    setSubmitError('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || 'Could not update passphrase.');
        setIsSubmitting(false);
        return;
      }
      setDone(true);
      setTimeout(() => router.push('/admin/login'), 1800);
    } catch {
      setSubmitError('Network error while updating passphrase.');
      setIsSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className="admin-auth-card">
        <p className="admin-auth-subtitle" style={{ marginBottom: 0 }}>
          Verifying cryptographic recovery token...
        </p>
      </div>
    );
  }

  if (!tokenValid) {
    return (
      <div className="admin-auth-card">
        <h1 className="admin-auth-title">INVALID RECOVERY LINK</h1>
        <div className="admin-alert admin-alert-error" style={{ margin: '16px 0 22px' }}>
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{tokenError}</span>
        </div>
        <Link href="/admin/forgot-password" className="admin-btn-primary" style={{ textDecoration: 'none' }}>
          Request New Recovery Link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="admin-auth-card">
        <h1 className="admin-auth-title">PASSPHRASE UPDATED</h1>
        <div className="admin-alert admin-alert-success" style={{ margin: '16px 0 22px' }}>
          <Check size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>Your new passphrase is active. Redirecting to Sign In...</span>
        </div>
        <Link href="/admin/login" className="admin-btn-primary" style={{ textDecoration: 'none' }}>
          Proceed to Sign In
        </Link>
      </div>
    );
  }

  return (
    <section className="admin-auth-card" aria-labelledby="reset-heading">
      <h1 id="reset-heading" className="admin-auth-title">
        SET NEW PASSPHRASE
      </h1>
      <p className="admin-auth-subtitle">
        Account: <strong>{targetEmail}</strong>
      </p>

      {submitError && (
        <div className="admin-alert admin-alert-error" role="alert" style={{ marginBottom: '16px' }}>
          <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="admin-form">
        <input type="hidden" name="username" value={targetEmail} autoComplete="username" />

        <div className="admin-field">
          <label htmlFor="new-password" className="admin-label">
            NEW PASSPHRASE
          </label>
          <div className="admin-input-wrap">
            <input
              id="new-password"
              name="new-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              enterKeyHint="next"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 12 characters"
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

        <div className="admin-field">
          <label htmlFor="confirm-password" className="admin-label">
            CONFIRM NEW PASSPHRASE
          </label>
          <input
            id="confirm-password"
            name="confirm-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            enterKeyHint="done"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter passphrase"
            className="admin-input"
          />
        </div>

        <div className="admin-pw-rules" aria-live="polite">
          {rules.map((r) => (
            <div key={r.label} className={`admin-pw-rule ${r.met ? 'met' : ''}`}>
              <Check size={12} />
              <span>{r.label}</span>
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || rules.some((r) => !r.met)}
          className="admin-btn-primary"
        >
          <KeyRound size={15} />
          {isSubmitting ? 'UPDATING...' : 'Update Passphrase'}
        </button>
      </form>
    </section>
  );
}

export default function AdminResetPasswordPage() {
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
          CREDENTIAL RESET
        </div>
      </div>

      <Suspense
        fallback={
          <div className="admin-auth-card">
            <p className="admin-auth-subtitle" style={{ marginBottom: 0 }}>
              Loading recovery interface...
            </p>
          </div>
        }
      >
        <ResetPasswordInner />
      </Suspense>

      <Link href="/admin/login" className="admin-auth-back">
        ← BACK TO SIGN IN
      </Link>
    </main>
  );
}

