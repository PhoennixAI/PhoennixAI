'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

export type ErrorPageCode = '404' | '503' | '500' | '403';

interface ErrorPageViewProps {
  code: ErrorPageCode;
  referenceId?: string;
  onRetry?: () => void;
}

const COTTAGE_IMAGE = '/3a6a7b4a04b732ef874699e0c944709fbd1f75d4.png';
const MONITOR_500_IMAGE = '/6ad5513615c1ba47a8b0bba1c4f4d16ed242a63c.png';
const DOOR_403_IMAGE = '/cb50923722ee2c16780306d0659e00f5cf641f24.png';

export default function ErrorPageView({
  code,
  referenceId = 'ERR-500-8F2A',
  onRetry,
}: ErrorPageViewProps) {
  const pathname = usePathname();
  const isScenic = code === '404' || code === '503';

  const handleRefresh = () => {
    if (onRetry) {
      onRetry();
      return;
    }
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  return (
    <div
      className={`err-shell ${
        isScenic ? 'err-shell-scenic' : code === '403' ? 'err-shell-centered' : 'err-shell-split'
      }`}
    >
      {isScenic && (
        <div className="err-scenic-backdrop" aria-hidden="true">
          <Image
            src={COTTAGE_IMAGE}
            alt=""
            fill
            priority
            sizes="100vw"
            className="err-scenic-img"
          />
          <div className="err-scenic-scrim" />
        </div>
      )}

      <div className="err-inner">
        <header className="err-header">
          <Link href="/" className="nav-logo-link err-brand-link" aria-label="PhoennixAI Home">
            <Image
              src="/logo-mark.png"
              alt=""
              width={42}
              height={42}
              priority
              className="nav-logo-mark"
            />
            <span className="nav-brand-wordmark">
              Phoenn<span className="nav-brand-accent">ix</span>AI
            </span>
          </Link>
        </header>

        {code === '404' && (
          <main className="err-main err-main-left">
            <div className="err-content-col">
              <div className="err-code">404</div>
              <h1 className="err-title">
                Oops, This Page could Not
                <br />
                Be Found
              </h1>
              <p className="err-desc">
                The page you&apos;re looking for may have been moved, removed, or the link may be
                incorrect.
              </p>
              <div className="err-actions">
                <Link href="/" className="err-btn-pill">
                  Back to Home
                </Link>
              </div>
            </div>
          </main>
        )}

        {code === '503' && (
          <main className="err-main err-main-left">
            <div className="err-content-col err-content-col-wide">
              <div className="err-code">503</div>
              <h1 className="err-title">We&apos;re closed for a moment</h1>
              <p className="err-desc">
                Phoennix AI is briefly unavailable, usually for maintenance or heavy traffic.
                Please check back shortly.
              </p>
              <div className="err-actions">
                <button type="button" onClick={handleRefresh} className="err-btn-rect">
                  REFRESH PAGE
                </button>
              </div>
            </div>
          </main>
        )}

        {code === '500' && (
          <main className="err-main err-main-split">
            <div className="err-content-col err-content-col-wide">
              <div className="err-code">500</div>
              <h1 className="err-title">Internal Server Error</h1>
              <p className="err-desc">
                Oops! Something went wrong on our end. We&apos;re working to fix the issue. Please
                try again in a moment.
              </p>
              <div className="err-actions">
                {pathname === '/' && onRetry ? (
                  <button type="button" onClick={onRetry} className="err-btn-pill">
                    Back to Home
                  </button>
                ) : (
                  <Link href="/" className="err-btn-pill">
                    Back to Home
                  </Link>
                )}
              </div>
              <div className="err-ref-id">Reference ID: {referenceId}</div>
            </div>

            <div className="err-split-art">
              <Image
                src={MONITOR_500_IMAGE}
                alt="Server error illustration"
                width={520}
                height={390}
                priority
                className="err-split-img"
              />
            </div>
          </main>
        )}

        {code === '403' && (
          <main className="err-main err-main-centered">
            <div className="err-centered-art">
              <Image
                src={DOOR_403_IMAGE}
                alt="403 Restricted Access"
                width={680}
                height={300}
                priority
                className="err-centered-img"
              />
            </div>

            <div className="err-centered-copy">
              <h1 className="err-title">You&apos;re not permitted to see this</h1>
              <p className="err-desc">
                The page you are trying to access has restricted access
                <br />
                If you feel this is a mistake, contact your admin.
              </p>
              <div className="err-actions err-actions-center">
                <Link href="/" className="err-btn-pill">
                  Back to Home
                </Link>
              </div>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}
