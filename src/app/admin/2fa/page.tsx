'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { KeyRound, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function AdminTwoFactorPage() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [useBackup, setUseBackup] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/verify-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim(), isBackupCode: useBackup }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Verification failed.');
        setIsSubmitting(false);
        return;
      }

      router.push('/admin/dashboard');
      router.refresh();
    } catch {
      setError('Network error during 2FA verification.');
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
          TWO-FACTOR VERIFICATION
        </div>
      </div>

      <section className="admin-auth-card" aria-labelledby="admin-2fa-heading">
        <h1 id="admin-2fa-heading" className="admin-auth-title">
          {useBackup ? 'RECOVERY BACKUP CODE' : 'AUTHENTICATOR CHECK'}
        </h1>
        <p className="admin-auth-subtitle">
          {useBackup
            ? 'Enter one of your single-use 8-character emergency backup recovery codes.'
            : 'Open your TOTP authenticator app and enter the current 6-digit verification code.'}
        </p>

        {error && (
          <div className="admin-alert admin-alert-error" role="alert" style={{ marginBottom: '18px' }}>
            <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="admin-form">
          <div className="admin-field">
            <label htmlFor="totp-code" className="admin-label">
              {useBackup ? 'BACKUP CODE (XXXX-XXXX)' : '6-DIGIT VERIFICATION CODE'}
            </label>
            {useBackup ? (
              <input
                id="totp-code"
                name="code"
                type="text"
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="done"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="ABCD-1234"
                className="admin-otp-input"
                style={{ fontSize: '1.25rem', letterSpacing: '0.2em' }}
              />
            ) : (
              <input
                id="totp-code"
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                enterKeyHint="done"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="admin-otp-input"
              />
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="admin-btn-primary">
            <KeyRound size={15} />
            {isSubmitting ? 'CHECKING...' : 'Verify Code'}
          </button>

          <button
            type="button"
            className="admin-inline-link"
            onClick={() => {
              setUseBackup((prev) => !prev);
              setCode('');
              setError('');
            }}
            style={{ textAlign: 'center', marginTop: '4px' }}
          >
            {useBackup
              ? 'Use 6-digit authenticator app code instead'
              : 'Lost device? Use an emergency backup code'}
          </button>
        </form>

        <div className="admin-auth-footer">
          <ShieldCheck size={14} />
          <span>RFC 6238 TOTP Standard • 5-Min Session Window</span>
        </div>
      </section>

      <Link href="/admin/login" className="admin-auth-back">
        ← BACK TO SIGN IN
      </Link>
    </main>
  );
}

