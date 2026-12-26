'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Check, Info, X } from 'lucide-react';

export type AdminToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface AdminToastOptions {
  title?: string;
  durationMs?: number; // 0 = persistent until dismissed
}

export interface AdminToastApi {
  notify: (variant: AdminToastVariant, message: string, options?: AdminToastOptions) => string;
  success: (message: string, options?: AdminToastOptions) => string;
  error: (message: string, options?: AdminToastOptions) => string;
  warning: (message: string, options?: AdminToastOptions) => string;
  info: (message: string, options?: AdminToastOptions) => string;
  dismiss: (id: string) => void;
  clearAll: () => void;
}

interface ToastItem {
  id: string;
  variant: AdminToastVariant;
  title?: string;
  message: string;
  timestamp: string;
  durationMs: number;
}

function formatToastTimestamp(date: Date): string {
  const rawHours = date.getHours();
  const ampm = rawHours >= 12 ? 'PM' : 'AM';
  const hours12 = rawHours % 12 || 12;
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `Today ${hours12}:${minutes}${ampm}`;
}

interface TimerState {
  timeoutId: number | null;
  remainingMs: number;
  startedAt: number;
  paused: boolean;
  hovered: boolean;
  focused: boolean;
}

const MAX_VISIBLE_TOASTS = 4;

const NOOP_TOAST_API: AdminToastApi = {
  notify: () => '',
  success: () => '',
  error: () => '',
  warning: () => '',
  info: () => '',
  dismiss: () => {},
  clearAll: () => {},
};

const AdminToastContext = createContext<AdminToastApi>(NOOP_TOAST_API);

function supportsNativePopover(): boolean {
  return typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');
}

export function useAdminToast(): AdminToastApi {
  return useContext(AdminToastContext);
}

export function AdminToastProvider({ children }: { children: React.ReactNode }) {
  const reactId = useId();
  const viewportId = `admin-toast-viewport-${reactId.replace(/:/g, '')}`;

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const toastElRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const closeBtnRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const timersRef = useRef<Map<string, TimerState>>(new Map());
  const pendingQueueRef = useRef<ToastItem[]>([]);
  const modalObserverRef = useRef<MutationObserver | null>(null);
  const priorFocusRef = useRef<HTMLElement | null>(null);
  const toastsRef = useRef<ToastItem[]>([]);
  const seqRef = useRef(0);

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [hasNativePopover, setHasNativePopover] = useState(true);
  const [politeAnnouncement, setPoliteAnnouncement] = useState('');
  const [assertiveAnnouncement, setAssertiveAnnouncement] = useState('');

  useEffect(() => {
    setHasNativePopover(supportsNativePopover());
  }, []);

  useEffect(() => {
    toastsRef.current = toasts;
  }, [toasts]);

  const announce = useCallback((item: ToastItem) => {
    if (typeof document === 'undefined') return;
    const text = [item.title, item.message].filter(Boolean).join('. ');
    if (!text) return;

    const doc = document as Document & {
      ariaNotify?: (message: string, options?: { priority?: 'normal' | 'high' }) => void;
    };

    if (typeof doc.ariaNotify === 'function') {
      try {
        doc.ariaNotify(text, { priority: item.variant === 'error' ? 'high' : 'normal' });
        return;
      } catch {
        // Fall through to live region if runtime rejects ariaNotify options
      }
    }

    if (item.variant === 'error') {
      setAssertiveAnnouncement('');
      requestAnimationFrame(() => setAssertiveAnnouncement(text));
    } else {
      setPoliteAnnouncement('');
      requestAnimationFrame(() => setPoliteAnnouncement(text));
    }
  }, []);

  const clearTimer = useCallback((id: string) => {
    const state = timersRef.current.get(id);
    if (state?.timeoutId !== null && state?.timeoutId !== undefined) {
      window.clearTimeout(state.timeoutId);
    }
    timersRef.current.delete(id);
  }, []);

  const removeToast = useCallback(
    (id: string, restoreFocusContext?: { focusWasInside: boolean; nextFocusIndex: number }) => {
      clearTimer(id);

      setToasts((prev) => {
        const next = prev.filter((t) => t.id !== id);
        if (restoreFocusContext?.focusWasInside) {
          requestAnimationFrame(() => {
            if (next.length > 0) {
              const targetIdx = Math.min(restoreFocusContext.nextFocusIndex, next.length - 1);
              const targetId = next[targetIdx]?.id;
              if (targetId) {
                closeBtnRefs.current.get(targetId)?.focus();
                return;
              }
            }
            const prior = priorFocusRef.current;
            if (prior && prior.isConnected && typeof prior.focus === 'function') {
              prior.focus();
            }
            priorFocusRef.current = null;
          });
        }
        return next;
      });
    },
    [clearTimer]
  );

  const scheduleTimer = useCallback(
    (id: string, delayMs: number) => {
      if (delayMs <= 0 || typeof window === 'undefined') return;
      const existing = timersRef.current.get(id);
      if (existing?.timeoutId !== null && existing?.timeoutId !== undefined) {
        window.clearTimeout(existing.timeoutId);
      }

      const timeoutId = window.setTimeout(() => {
        removeToast(id);
      }, delayMs);

      timersRef.current.set(id, {
        timeoutId,
        remainingMs: delayMs,
        startedAt: Date.now(),
        paused: false,
        hovered: existing?.hovered ?? false,
        focused: existing?.focused ?? false,
      });
    },
    [removeToast]
  );

  const pauseToast = useCallback((id: string, reason: 'hover' | 'focus') => {
    const state = timersRef.current.get(id);
    if (!state) return;

    if (reason === 'hover') state.hovered = true;
    if (reason === 'focus') state.focused = true;

    if (!state.paused && state.timeoutId !== null) {
      window.clearTimeout(state.timeoutId);
      state.timeoutId = null;
      const elapsed = Date.now() - state.startedAt;
      state.remainingMs = Math.max(1200, state.remainingMs - elapsed);
      state.paused = true;
    }
  }, []);

  const resumeToast = useCallback(
    (id: string, reason: 'hover' | 'focus') => {
      const state = timersRef.current.get(id);
      if (!state) return;

      if (reason === 'hover') state.hovered = false;
      if (reason === 'focus') state.focused = false;

      if (!state.hovered && !state.focused && state.paused && state.remainingMs > 0) {
        scheduleTimer(id, state.remainingMs);
      }
    },
    [scheduleTimer]
  );

  const enqueueVisibleToast = useCallback(
    (item: ToastItem) => {
      setToasts((prev) => {
        const next = [...prev, item];
        if (next.length > MAX_VISIBLE_TOASTS) {
          const evicted = next.slice(0, next.length - MAX_VISIBLE_TOASTS);
          evicted.forEach((ev) => clearTimer(ev.id));
          return next.slice(next.length - MAX_VISIBLE_TOASTS);
        }
        return next;
      });

      if (item.durationMs > 0) {
        scheduleTimer(item.id, item.durationMs);
      }
      announce(item);
    },
    [announce, clearTimer, scheduleTimer]
  );

  const watchModalClose = useCallback(() => {
    if (modalObserverRef.current || typeof document === 'undefined') return;

    const observer = new MutationObserver(() => {
      if (!document.querySelector('dialog[open]')) {
        observer.disconnect();
        modalObserverRef.current = null;
        const queued = pendingQueueRef.current.splice(0);
        queued.forEach((item) => enqueueVisibleToast(item));
      }
    });

    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['open'],
      childList: true,
      subtree: true,
    });
    modalObserverRef.current = observer;
  }, [enqueueVisibleToast]);

  const notify = useCallback(
    (variant: AdminToastVariant, message: string, options?: AdminToastOptions): string => {
      const cleanMessage = message.trim();
      if (!cleanMessage) return '';

      seqRef.current += 1;
      const id = `toast-${Date.now()}-${seqRef.current}`;
      const defaultDuration = variant === 'error' || variant === 'warning' ? 7000 : 5000;
      const durationMs = options?.durationMs ?? defaultDuration;
      const item: ToastItem = {
        id,
        variant,
        title: options?.title?.trim() || undefined,
        message: cleanMessage,
        timestamp: formatToastTimestamp(new Date()),
        durationMs,
      };

      if (typeof window === 'undefined') return id;

      // Defer one frame so same-tick modal closes commit before checking <dialog open>
      requestAnimationFrame(() => {
        if (document.querySelector('dialog[open]')) {
          pendingQueueRef.current.push(item);
          watchModalClose();
        } else {
          enqueueVisibleToast(item);
        }
      });

      return id;
    },
    [enqueueVisibleToast, watchModalClose]
  );

  const dismiss = useCallback(
    (id: string) => {
      const index = toastsRef.current.findIndex((t) => t.id === id);
      const toastEl = toastElRefs.current.get(id);
      const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
      const focusWasInside = Boolean(toastEl && activeEl && toastEl.contains(activeEl));
      removeToast(id, {
        focusWasInside,
        nextFocusIndex: index >= 0 ? index : 0,
      });
    },
    [removeToast]
  );

  const clearAll = useCallback(() => {
    pendingQueueRef.current = [];
    toastsRef.current.forEach((t) => clearTimer(t.id));
    setToasts([]);
  }, [clearTimer]);

  // Sync viewport popover state with active toasts
  useEffect(() => {
    const el = viewportRef.current as (HTMLDivElement & {
      showPopover?: () => void;
      hidePopover?: () => void;
    }) | null;
    if (!el || !supportsNativePopover()) return;

    try {
      if (toasts.length > 0) {
        if (!el.matches(':popover-open')) {
          el.showPopover?.();
        }
      } else if (el.matches(':popover-open')) {
        el.hidePopover?.();
      }
    } catch {
      // Ignore InvalidStateError if element is temporarily disconnected
    }
  }, [toasts.length]);

  // Keep state synced if native popovertargetaction="hide" closes the last toast
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const handleToggle = (e: Event) => {
      const evt = e as Event & { newState?: string };
      if (evt.newState === 'closed' && toastsRef.current.length > 0) {
        toastsRef.current.forEach((t) => clearTimer(t.id));
        setToasts([]);
      }
    };

    el.addEventListener('toggle', handleToggle);
    return () => el.removeEventListener('toggle', handleToggle);
  }, [clearTimer]);

  // Cleanup timers and modal observer on unmount
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((state) => {
        if (state.timeoutId !== null) window.clearTimeout(state.timeoutId);
      });
      timers.clear();
      modalObserverRef.current?.disconnect();
    };
  }, []);

  const handleRegionFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    const related = e.relatedTarget as Node | null;
    if (!e.currentTarget.contains(related) && related instanceof HTMLElement) {
      priorFocusRef.current = related;
    }
  };

  const handleRegionBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    const next = e.relatedTarget as Node | null;
    if (!e.currentTarget.contains(next)) {
      priorFocusRef.current = null;
    }
  };

  const api = useMemo<AdminToastApi>(
    () => ({
      notify,
      success: (message, options) => notify('success', message, options),
      error: (message, options) => notify('error', message, options),
      warning: (message, options) => notify('warning', message, options),
      info: (message, options) => notify('info', message, options),
      dismiss,
      clearAll,
    }),
    [notify, dismiss, clearAll]
  );

  return (
    <AdminToastContext.Provider value={api}>
      {children}

      {/* Pre-mounted accessible live region context fallback for browsers without ariaNotify() */}
      <p className="admin-sr-only">Screen reader announcements</p>
      <div className="admin-sr-only" aria-live="polite" aria-atomic="true">
        {politeAnnouncement}
      </div>
      <div className="admin-sr-only" aria-live="assertive" aria-atomic="true">
        {assertiveAnnouncement}
      </div>

      {/* Consistent Top-Layer Notification Region (bottom-right) */}
      <div
        ref={viewportRef}
        id={viewportId}
        role="region"
        aria-label="Notifications"
        popover="manual"
        className={`admin-toast-viewport${!hasNativePopover && toasts.length > 0 ? ' :popover-open' : ''}`}
        onFocus={handleRegionFocus}
        onBlur={handleRegionBlur}
      >
        {toasts.map((toastItem) => {
          const isSingleToast = toasts.length === 1;
          return (
            <div
              key={toastItem.id}
              ref={(node) => {
                if (node) toastElRefs.current.set(toastItem.id, node);
                else toastElRefs.current.delete(toastItem.id);
              }}
              className={`admin-toast admin-toast-${toastItem.variant}`}
              onMouseEnter={() => pauseToast(toastItem.id, 'hover')}
              onMouseLeave={() => {
                const el = toastElRefs.current.get(toastItem.id);
                if (!el?.contains(document.activeElement)) {
                  resumeToast(toastItem.id, 'hover');
                }
              }}
              onFocus={() => pauseToast(toastItem.id, 'focus')}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  resumeToast(toastItem.id, 'focus');
                }
              }}
            >
              <div className="admin-toast-row">
                <span
                  className={`admin-toast-icon admin-toast-icon-${toastItem.variant}`}
                  aria-hidden="true"
                >
                  {toastItem.variant === 'success' && <Check size={14} strokeWidth={2.75} />}
                  {toastItem.variant === 'warning' && (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
                        fill="#E2B737"
                      />
                      <path
                        d="M12 9v5"
                        stroke="#252D30"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <circle cx="12" cy="17" r="1.2" fill="#252D30" />
                    </svg>
                  )}
                  {toastItem.variant === 'error' && <X size={14} strokeWidth={2.5} />}
                  {toastItem.variant === 'info' && <Info size={14} strokeWidth={2.3} />}
                </span>

                <div className="admin-toast-body">
                  {toastItem.title && (
                    <div className="admin-toast-title">{toastItem.title}</div>
                  )}
                  <div className="admin-toast-message">{toastItem.message}</div>
                  <div className="admin-toast-timestamp">{toastItem.timestamp}</div>
                </div>

                <button
                  ref={(node) => {
                    if (node) closeBtnRefs.current.set(toastItem.id, node);
                    else closeBtnRefs.current.delete(toastItem.id);
                  }}
                  type="button"
                  className="admin-toast-close"
                  aria-label="Close notification"
                  {...(isSingleToast
                    ? { popoverTarget: viewportId, popoverTargetAction: 'hide' as const }
                    : {})}
                  onClick={() => dismiss(toastItem.id)}
                >
                  <X size={15} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </AdminToastContext.Provider>
  );
}

