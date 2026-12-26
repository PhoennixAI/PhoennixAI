'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Check, Lock, X } from 'lucide-react';
import {
  applyConsentSideEffects,
  getCookiePreferences,
  setCookiePreferences,
  type CookiePreferences,
  type OptionalCookiePreferences,
} from '@/lib/cookie-consent';

const TOAST_DURATION_MS = 4800;
const BANNER_REVEAL_DELAY_MS = 350;
const BANNER_EXIT_DELAY_MS = 220;

const DEFAULT_DRAFT_PREFS: OptionalCookiePreferences = {
  analytics: true,
  functional: false,
  marketing: false,
};

interface ToastState {
  id: number;
  message: string;
}

interface ToastTimerState {
  timeoutId: number | null;
  remainingMs: number;
  startedAt: number;
  paused: boolean;
  hovered: boolean;
  focused: boolean;
}

let cachedSupportsDisplayTransition: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedSupportsDisplayTransition !== undefined) {
    return cachedSupportsDisplayTransition;
  }
  if (
    typeof window === 'undefined' ||
    !window.CSS?.supports?.('transition-behavior', 'allow-discrete') ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedSupportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedSupportsDisplayTransition;
}

function supportsTopLayerExit(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

async function closeTopLayer(element: HTMLDialogElement): Promise<void> {
  if (!element.open) return;

  if (!supportsTopLayerExit()) {
    element.setAttribute('data-closing', '');
    const animations = element.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((resolve) => window.setTimeout(resolve, 1000)),
      ]);
    }
    if (!element.hasAttribute('data-closing')) return;
    element.removeAttribute('data-closing');
  }

  if (element.open) {
    element.close();
  }
}

function supportsNativePopover(): boolean {
  return typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');
}

function getToastCopy(prefs: OptionalCookiePreferences): string {
  if (prefs.analytics && prefs.functional && prefs.marketing) {
    return 'All cookies are enabled. You can change this anytime in Cookie settings.';
  }
  if (!prefs.analytics && !prefs.functional && !prefs.marketing) {
    return 'Optional cookies are disabled. You can change this anytime in Cookie settings.';
  }
  return 'Your cookie preferences are active. You can change this anytime in Cookie settings.';
}

export default function CookieConsentBanner() {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname?.startsWith('/admin'));

  const reactId = useId().replace(/:/g, '');
  const toastViewportId = `cookie-toast-viewport-${reactId}`;
  const dialogTitleId = `cookie-prefs-title-${reactId}`;
  const analyticsId = `cookie-pref-analytics-${reactId}`;
  const analyticsDescId = `cookie-pref-analytics-desc-${reactId}`;
  const functionalId = `cookie-pref-functional-${reactId}`;
  const functionalDescId = `cookie-pref-functional-desc-${reactId}`;
  const marketingId = `cookie-pref-marketing-${reactId}`;
  const marketingDescId = `cookie-pref-marketing-desc-${reactId}`;

  const [bannerVisible, setBannerVisible] = useState(false);
  const [bannerClosing, setBannerClosing] = useState(false);
  const [savedPrefs, setSavedPrefs] = useState<CookiePreferences | null>(null);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [draftPrefs, setDraftPrefs] = useState<OptionalCookiePreferences>(DEFAULT_DRAFT_PREFS);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isToastPaused, setIsToastPaused] = useState(false);
  const [hasNativePopover, setHasNativePopover] = useState(true);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const toastViewportRef = useRef<HTMLDivElement | null>(null);
  const toastCardRef = useRef<HTMLDivElement | null>(null);
  const settingsBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const bannerExitTimeoutRef = useRef<number | null>(null);
  const toastSeqRef = useRef(0);
  const closingPromiseRef = useRef<Promise<void> | null>(null);
  const toastTimerRef = useRef<ToastTimerState>({
    timeoutId: null,
    remainingMs: TOAST_DURATION_MS,
    startedAt: 0,
    paused: false,
    hovered: false,
    focused: false,
  });

  const savedPrefsRef = useRef<CookiePreferences | null>(savedPrefs);
  useEffect(() => {
    savedPrefsRef.current = savedPrefs;
  }, [savedPrefs]);

  const clearToastTimer = useCallback(() => {
    const timer = toastTimerRef.current;
    if (timer.timeoutId !== null) {
      window.clearTimeout(timer.timeoutId);
      timer.timeoutId = null;
    }
    timer.paused = false;
    timer.hovered = false;
    timer.focused = false;
    timer.remainingMs = TOAST_DURATION_MS;
    setIsToastPaused(false);
  }, []);

  const announceToast = useCallback((message: string) => {
    if (typeof document === 'undefined') return;
    const text = `Preferences saved. ${message}`;
    const doc = document as Document & {
      ariaNotify?: (msg: string, options?: { priority?: 'normal' | 'high' }) => void;
    };

    if (typeof doc.ariaNotify === 'function') {
      try {
        doc.ariaNotify(text, { priority: 'normal' });
        return;
      } catch {
        // Fall back to live region when ariaNotify rejects options
      }
    }

    setLiveAnnouncement('');
    requestAnimationFrame(() => setLiveAnnouncement(text));
  }, []);

  const dismissToast = useCallback(
    (restoreFocusToSettings = false) => {
      const card = toastCardRef.current;
      const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
      const focusWasInside = Boolean(card && activeEl && card.contains(activeEl));

      clearToastTimer();
      setToast(null);

      if (restoreFocusToSettings || focusWasInside) {
        requestAnimationFrame(() => {
          settingsBtnRef.current?.focus();
        });
      }
    },
    [clearToastTimer]
  );

  const scheduleToastTimer = useCallback(
    (delayMs: number) => {
      if (typeof window === 'undefined' || delayMs <= 0) return;
      const timer = toastTimerRef.current;
      if (timer.timeoutId !== null) {
        window.clearTimeout(timer.timeoutId);
      }
      timer.remainingMs = delayMs;
      timer.startedAt = Date.now();
      timer.paused = false;
      timer.timeoutId = window.setTimeout(() => {
        clearToastTimer();
        setToast(null);
      }, delayMs);
    },
    [clearToastTimer]
  );

  const pauseToast = useCallback((reason: 'hover' | 'focus') => {
    const timer = toastTimerRef.current;
    if (reason === 'hover') timer.hovered = true;
    if (reason === 'focus') timer.focused = true;

    if (!timer.paused && timer.timeoutId !== null) {
      window.clearTimeout(timer.timeoutId);
      timer.timeoutId = null;
      const elapsed = Date.now() - timer.startedAt;
      timer.remainingMs = Math.max(400, timer.remainingMs - elapsed);
      timer.paused = true;
      setIsToastPaused(true);
    }
  }, []);

  const resumeToast = useCallback(
    (reason: 'hover' | 'focus') => {
      const timer = toastTimerRef.current;
      if (reason === 'hover') timer.hovered = false;
      if (reason === 'focus') timer.focused = false;

      if (!timer.hovered && !timer.focused && timer.paused && timer.remainingMs > 0) {
        setIsToastPaused(false);
        scheduleToastTimer(timer.remainingMs);
      }
    },
    [scheduleToastTimer]
  );

  const triggerSavedToast = useCallback(
    (prefs: OptionalCookiePreferences) => {
      clearToastTimer();
      toastSeqRef.current += 1;
      const message = getToastCopy(prefs);
      setToast({ id: toastSeqRef.current, message });
      scheduleToastTimer(TOAST_DURATION_MS);
      announceToast(message);
    },
    [announceToast, clearToastTimer, scheduleToastTimer]
  );

  const openPreferencesModal = useCallback(() => {
    dismissToast(false);
    const current = savedPrefsRef.current;
    setDraftPrefs(
      current
        ? {
            analytics: current.analytics,
            functional: current.functional,
            marketing: current.marketing,
          }
        : DEFAULT_DRAFT_PREFS
    );
    setPrefsOpen(true);
  }, [dismissToast]);

  const requestCloseModal = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) {
      setPrefsOpen(false);
      return;
    }

    if (closingPromiseRef.current) {
      await closingPromiseRef.current;
      return;
    }

    const promise = closeTopLayer(dialog).finally(() => {
      closingPromiseRef.current = null;
    });
    closingPromiseRef.current = promise;
    await promise;
  }, []);

  useEffect(() => {
    setHasNativePopover(supportsNativePopover());
  }, []);

  // Initial mount: apply saved consent or fade the banner up after initial render
  useEffect(() => {
    if (isAdminRoute) return;

    const existing = getCookiePreferences();
    let revealTimeoutId: number | null = null;

    if (existing) {
      applyConsentSideEffects(existing);
      setSavedPrefs(existing);
      setBannerVisible(false);
    } else {
      revealTimeoutId = window.setTimeout(() => {
        setBannerVisible(true);
      }, BANNER_REVEAL_DELAY_MS);
    }

    const handleReopen = () => {
      openPreferencesModal();
    };

    window.addEventListener('phoennix:open-cookie-banner', handleReopen);
    return () => {
      if (revealTimeoutId !== null) window.clearTimeout(revealTimeoutId);
      if (bannerExitTimeoutRef.current !== null) window.clearTimeout(bannerExitTimeoutRef.current);
      window.removeEventListener('phoennix:open-cookie-banner', handleReopen);
    };
  }, [isAdminRoute, openPreferencesModal]);

  // Sync top-layer popover state with active toast
  useEffect(() => {
    const el = toastViewportRef.current as
      | (HTMLDivElement & { showPopover?: () => void; hidePopover?: () => void })
      | null;
    if (!el || !supportsNativePopover()) return;

    const modalOpen = Boolean(document.querySelector('dialog[open]'));
    try {
      if (toast && !modalOpen) {
        if (!el.matches(':popover-open')) {
          el.showPopover?.();
        }
      } else if (el.matches(':popover-open')) {
        el.hidePopover?.();
      }
    } catch {
      // Ignore InvalidStateError if element is temporarily disconnected
    }
  }, [toast, prefsOpen]);

  // Keep React state synced if native popovertargetaction="hide" closes the toast
  useEffect(() => {
    const el = toastViewportRef.current;
    if (!el) return;

    const handleToggle = (event: Event) => {
      const evt = event as Event & { newState?: string };
      if (evt.newState === 'closed') {
        clearToastTimer();
        setToast(null);
      }
    };

    el.addEventListener('toggle', handleToggle);
    return () => el.removeEventListener('toggle', handleToggle);
  }, [clearToastTimer]);

  // Sync modal <dialog> open state with native showModal()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (prefsOpen) {
      dialog.removeAttribute('data-closing');
      if (!dialog.open) {
        dialog.returnValue = '';
        dialog.showModal();
      }
    } else if (dialog.open && !closingPromiseRef.current) {
      void requestCloseModal();
    }
  }, [prefsOpen, requestCloseModal]);

  // Intercept cancel (Esc / request-close) for animated exit and sync native close
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      void requestCloseModal();
    };

    const handleClose = () => {
      dialog.returnValue = '';
      dialog.removeAttribute('data-closing');
      setPrefsOpen(false);
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
    };
  }, [requestCloseModal]);

  // Safari fallback for browsers without native <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof HTMLDialogElement === 'undefined' || 'closedBy' in HTMLDialogElement.prototype) {
      return;
    }

    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event);
    };
    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event)) {
        void requestCloseModal();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [requestCloseModal]);

  // Cleanup active timers on unmount
  useEffect(() => {
    const timer = toastTimerRef.current;
    return () => {
      if (timer.timeoutId !== null) window.clearTimeout(timer.timeoutId);
      if (bannerExitTimeoutRef.current !== null) window.clearTimeout(bannerExitTimeoutRef.current);
    };
  }, []);

  if (isAdminRoute) {
    return null;
  }

  const handleBannerChoice = (accepted: boolean) => {
    if (bannerClosing) return;

    const next = setCookiePreferences({
      analytics: accepted,
      functional: accepted,
      marketing: accepted,
    });
    setSavedPrefs(next);
    setBannerClosing(true);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = prefersReducedMotion ? 0 : BANNER_EXIT_DELAY_MS;

    if (bannerExitTimeoutRef.current !== null) {
      window.clearTimeout(bannerExitTimeoutRef.current);
    }

    bannerExitTimeoutRef.current = window.setTimeout(() => {
      setBannerVisible(false);
      setBannerClosing(false);
      triggerSavedToast(next);
    }, delay);
  };

  const handleModalSave = async (prefsToSave: OptionalCookiePreferences) => {
    const next = setCookiePreferences(prefsToSave);
    setSavedPrefs(next);
    setBannerVisible(false);
    setBannerClosing(false);
    await requestCloseModal();
    triggerSavedToast(next);
  };

  return (
    <>
      {bannerVisible && (
        <aside
          className="cookie-consent-banner"
          role="region"
          aria-labelledby="cookie-consent-title"
          data-closing={bannerClosing ? 'true' : undefined}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/upper-abstract.svg"
            alt=""
            aria-hidden="true"
            className="cookie-crumb cookie-crumb-top-left"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/Lower-left-crumbs.svg"
            alt=""
            aria-hidden="true"
            className="cookie-crumb cookie-crumb-bottom"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/upper-abstract.svg"
            alt=""
            aria-hidden="true"
            className="cookie-crumb cookie-crumb-top-right"
          />

          <div className="cookie-consent-inner">
            <div className="cookie-consent-visual" aria-hidden="true">
              <Image
                src="/0c9e2e2817da07ea8c0d7dfbfa9f379aead05b30.png"
                alt=""
                width={220}
                height={176}
                className="cookie-consent-img"
              />
            </div>

            <div className="cookie-consent-body">
              <h2 id="cookie-consent-title" className="cookie-consent-heading">
                Website cookies
              </h2>
              <p className="cookie-consent-text">
                This website uses cookies to help us understand the way visitors use it. We
                can&apos;t identify you with them and we don&apos;t share the data with anyone
                else. If you click Reject we will set a single cookie to remember your
                preference. Find out more in our{' '}
                <Link href="/privacy-policy" className="cookie-consent-link">
                  privacy policy
                </Link>
                .
              </p>

              <div className="cookie-consent-actions">
                <button
                  type="button"
                  className="cookie-btn cookie-btn-accept"
                  onClick={() => handleBannerChoice(true)}
                >
                  ACCEPT
                </button>
                <button
                  type="button"
                  className="cookie-btn cookie-btn-reject"
                  onClick={() => handleBannerChoice(false)}
                >
                  REJECT
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Pre-mounted polite live region fallback for screen readers without ariaNotify() */}
      <p className="cookie-sr-only">Screen reader announcements</p>
      <div className="cookie-sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Bottom-left Preferences Saved Toaster (Top-Layer Manual Popover) */}
      <div
        ref={toastViewportRef}
        id={toastViewportId}
        role="region"
        aria-label="Cookie notifications"
        popover="manual"
        className={`cookie-toast-viewport${!hasNativePopover && toast && !prefsOpen ? ' :popover-open' : ''}`}
      >
        {toast && (
          <div
            key={toast.id}
            ref={toastCardRef}
            className="cookie-toast-card"
            data-paused={isToastPaused ? 'true' : undefined}
            onMouseEnter={() => pauseToast('hover')}
            onMouseLeave={() => {
              if (!toastCardRef.current?.contains(document.activeElement)) {
                resumeToast('hover');
              }
            }}
            onFocus={() => pauseToast('focus')}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                resumeToast('focus');
              }
            }}
          >
            <div className="cookie-toast-content">
              <span className="cookie-toast-check" aria-hidden="true">
                <Check size={16} strokeWidth={2.6} />
              </span>

              <div className="cookie-toast-body">
                <div className="cookie-toast-title">Preferences saved</div>
                <p className="cookie-toast-desc">{toast.message}</p>
              </div>

              <button
                type="button"
                className="cookie-toast-close"
                aria-label="Close notification"
                popoverTarget={toastViewportId}
                popoverTargetAction="hide"
                onClick={() => dismissToast(true)}
              >
                <X size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            <div className="cookie-toast-loader-track" aria-hidden="true">
              <div
                className="cookie-toast-loader-bar"
                style={{ '--cookie-toast-duration': `${TOAST_DURATION_MS}ms` } as React.CSSProperties}
              />
            </div>
          </div>
        )}
      </div>

      {/* Floating Cookie Settings Pill */}
      {savedPrefs !== null && !bannerVisible && (
        <button
          ref={settingsBtnRef}
          type="button"
          className="cookie-settings-pill"
          onClick={openPreferencesModal}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            className="cookie-settings-pill-icon"
            aria-hidden="true"
          >
            <path
              d="M12 2.25C6.615 2.25 2.25 6.615 2.25 12C2.25 17.385 6.615 21.75 12 21.75C17.385 21.75 21.75 17.385 21.75 12C21.75 11.42 21.69 10.86 21.59 10.31C20.22 10.48 18.88 9.69 18.42 8.33C17.99 7.05 18.46 5.66 19.51 4.86C17.71 3.22 15.01 2.25 12 2.25Z"
              fill="#f0a958"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle cx="8.6" cy="9.4" r="1.45" fill="#743d16" />
            <circle cx="14.3" cy="14.6" r="1.65" fill="#743d16" />
            <circle cx="8.4" cy="15.3" r="1.2" fill="#743d16" />
          </svg>
          <span>Cookie settings</span>
        </button>
      )}

      {/* Cookie Preferences Native Modal Dialog */}
      <dialog
        ref={dialogRef}
        className="cookie-prefs-dialog"
        aria-labelledby={dialogTitleId}
        {...({ closedby: 'any' } as React.DialogHTMLAttributes<HTMLDialogElement>)}
      >
        <div className="cookie-prefs-header">
          <div className="cookie-prefs-title-row">
            <h1 id={dialogTitleId} className="cookie-prefs-title">
              Cookie preferences
            </h1>
            <button
              type="button"
              className="cookie-prefs-close-btn"
              aria-label="Close cookie preferences"
              onClick={() => void requestCloseModal()}
            >
              <X size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
          <p className="cookie-prefs-subtitle">
            Choose which cookies we can use. Your choice applies to this browser and you can
            change it at any time.
          </p>
        </div>

        <div className="cookie-prefs-necessary-card">
          <div className="cookie-prefs-item-copy">
            <div className="cookie-prefs-item-title">Strictly necessary</div>
            <p className="cookie-prefs-item-desc">
              Essential for security, page navigation and remembering your choices. Cannot be
              turned off.
            </p>
          </div>
          <span className="cookie-prefs-always-badge">
            <Lock size={11} strokeWidth={2.1} aria-hidden="true" />
            <span>ALWAYS ACTIVE</span>
          </span>
        </div>

        <div className="cookie-prefs-list-card">
          <div className="cookie-prefs-row">
            <label htmlFor={analyticsId} className="cookie-prefs-row-label">
              <span className="cookie-prefs-item-title">Performance &amp; analytics</span>
              <span id={analyticsDescId} className="cookie-prefs-item-desc">
                Helps us understand how visitors use the site so we can improve it.
              </span>
            </label>
            <input
              id={analyticsId}
              type="checkbox"
              role="switch"
              className="cookie-prefs-switch"
              checked={draftPrefs.analytics}
              onChange={(event) =>
                setDraftPrefs((prev) => ({ ...prev, analytics: event.target.checked }))
              }
              aria-describedby={analyticsDescId}
            />
          </div>

          <div className="cookie-prefs-row">
            <label htmlFor={functionalId} className="cookie-prefs-row-label">
              <span className="cookie-prefs-item-title">Functional</span>
              <span id={functionalDescId} className="cookie-prefs-item-desc">
                Remembers your region and settings for a more personal experience.
              </span>
            </label>
            <input
              id={functionalId}
              type="checkbox"
              role="switch"
              className="cookie-prefs-switch"
              checked={draftPrefs.functional}
              onChange={(event) =>
                setDraftPrefs((prev) => ({ ...prev, functional: event.target.checked }))
              }
              aria-describedby={functionalDescId}
            />
          </div>

          <div className="cookie-prefs-row">
            <label htmlFor={marketingId} className="cookie-prefs-row-label">
              <span className="cookie-prefs-item-title">Marketing &amp; targeting</span>
              <span id={marketingDescId} className="cookie-prefs-item-desc">
                Used to show relevant ads and measure campaign performance.
              </span>
            </label>
            <input
              id={marketingId}
              type="checkbox"
              role="switch"
              className="cookie-prefs-switch"
              checked={draftPrefs.marketing}
              onChange={(event) =>
                setDraftPrefs((prev) => ({ ...prev, marketing: event.target.checked }))
              }
              aria-describedby={marketingDescId}
            />
          </div>
        </div>

        <div className="cookie-prefs-footer">
          <Link
            href="/cookie-policy"
            className="cookie-prefs-policy-link"
            onClick={() => void requestCloseModal()}
          >
            View cookie policy
          </Link>

          <div className="cookie-prefs-actions">
            <button
              type="button"
              className="cookie-prefs-btn cookie-prefs-btn-outline"
              onClick={() =>
                void handleModalSave({
                  analytics: false,
                  functional: false,
                  marketing: false,
                })
              }
            >
              REJECT ALL
            </button>
            <button
              type="button"
              className="cookie-prefs-btn cookie-prefs-btn-outline"
              onClick={() =>
                void handleModalSave({
                  analytics: true,
                  functional: true,
                  marketing: true,
                })
              }
            >
              ACCEPT ALL
            </button>
            <button
              type="button"
              autoFocus
              className="cookie-prefs-btn cookie-prefs-btn-primary"
              onClick={() => void handleModalSave(draftPrefs)}
            >
              SAVE PREFERENCES
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
