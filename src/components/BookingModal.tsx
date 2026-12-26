'use client';

import React, { useEffect, useId, useRef } from 'react';
import { Clock, X } from 'lucide-react';
import {
  CAL_DISCOVERY_SESSION_URL,
  CAL_INTRO_CALL_URL,
} from '@/lib/cal-links';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingModal({ isOpen, onClose }: BookingModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Synchronize React `isOpen` prop with native top-layer `showModal()` / `close()`
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Propagate native dialog close (Esc, backdrop light-dismiss, or close button) back to parent state
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onCloseRef.current();
    };

    dialog.addEventListener('close', handleClose);
    return () => {
      dialog.removeEventListener('close', handleClose);
    };
  }, []);

  // Fallback for browsers without native `<dialog closedby="any">` support (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof HTMLDialogElement === 'undefined') return;

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const handleClick = (event: MouseEvent) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isDialogContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (isDialogContent) return;
        dialog.close();
      };

      dialog.addEventListener('click', handleClick);
      return () => {
        dialog.removeEventListener('click', handleClick);
      };
    }
  }, []);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as React.DialogHTMLAttributes<HTMLDialogElement>)}
      aria-labelledby={titleId}
      className="connect-choice-dialog"
    >
      <form method="dialog" className="connect-choice-close-form">
        <button
          type="submit"
          value="cancel"
          className="connect-choice-close-btn"
          aria-label="Close dialog"
        >
          <X size={20} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </form>

      <div className="connect-choice-header">
        <h1 id={titleId} className="connect-choice-title">
          LET&rsquo;S CONNECT
        </h1>
        <p className="connect-choice-lead">Ready to automate your workflows?</p>

        <div className="connect-choice-copy">
          <p className="connect-choice-copy-bold">
            Choose an option below to connect with us.
          </p>
          <p className="connect-choice-copy-sub">
            Start with a brief Intro Call to see if we&apos;re a great fit, or select a
            deep-dive Discovery Session to map out your specific solution.
          </p>
        </div>
      </div>

      <div className="connect-choice-tray">
        <a
          href={CAL_INTRO_CALL_URL}
          target="_blank"
          rel="noopener noreferrer"
          autoFocus
          className="connect-choice-card connect-choice-card-featured"
          onClick={() => dialogRef.current?.close()}
        >
          <div className="connect-choice-card-main">
            <div className="connect-choice-card-heading">INTRO CALL</div>
            <p className="connect-choice-card-desc">
              A quick 15-minute vibe check to discuss your project and ensure we&apos;re the
              perfect fit for each other.
            </p>
          </div>

          <span className="connect-choice-duration">
            <Clock size={14} strokeWidth={1.8} aria-hidden="true" />
            <span>15m</span>
          </span>
        </a>

        <a
          href={CAL_DISCOVERY_SESSION_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="connect-choice-card"
          onClick={() => dialogRef.current?.close()}
        >
          <div className="connect-choice-card-main">
            <div className="connect-choice-card-heading">DISCOVERY SESSION</div>
            <p className="connect-choice-card-desc">
              A deep-dive 30-minute strategy session to map out your specific goals and
              uncover workflow bottlenecks.
            </p>
          </div>

          <span className="connect-choice-duration">
            <Clock size={14} strokeWidth={1.8} aria-hidden="true" />
            <span>30m</span>
          </span>
        </a>
      </div>
    </dialog>
  );
}
