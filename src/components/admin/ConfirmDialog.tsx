'use client';

import React, { useEffect, useId, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'warning';
  busy?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

/**
 * Accessible native modal confirmation dialog for destructive actions (soft-delete, purge,
 * subscriber removal). Keeps initial focus on the safe Cancel action.
 */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm Delete',
  cancelLabel = 'Cancel',
  tone = 'danger',
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.returnValue = '';
        dialog.showModal();
        cancelBtnRef.current?.focus();
      }
    } else if (dialog.open) {
      dialog.returnValue = '';
      dialog.close();
    }
  }, [open]);

  // Safari fallback for browsers without native <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const outside = (event: MouseEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (event: PointerEvent) => {
      pressedOutside = outside(event);
    };
    const onPointerUp = (event: PointerEvent) => {
      if (pressedOutside && outside(event) && !busy) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [busy]);

  return (
    <dialog
      ref={dialogRef}
      className="admin-dialog"
      style={{ width: 'min(480px, calc(100vw - 32px))' }}
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = '';
        }
        if (open && !busy) {
          onCancel();
        }
      }}
      onCancel={(e) => {
        if (busy) e.preventDefault();
      }}
      {...({ closedby: busy ? 'none' : 'any' } as Record<string, unknown>)}
    >
      <div className="admin-dialog-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span
            className={`admin-badge ${tone === 'danger' ? 'badge-danger' : 'badge-olive'}`}
            aria-hidden="true"
          >
            <AlertTriangle size={13} />
          </span>
          <h2 id={titleId} className="admin-dialog-title">
            {title}
          </h2>
        </div>
        <button
          type="button"
          className="admin-btn-secondary"
          style={{ padding: '6px 9px' }}
          disabled={busy}
          onClick={onCancel}
          aria-label="Close confirmation dialog"
        >
          <X size={15} />
        </button>
      </div>

      <div id={descId} className="admin-dialog-body" style={{ fontSize: '0.95rem', lineHeight: 1.55 }}>
        {message}
      </div>

      <div className="admin-dialog-footer">
        <button
          ref={cancelBtnRef}
          type="button"
          autoFocus
          className="admin-btn-secondary"
          disabled={busy}
          onClick={onCancel}
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          className={tone === 'danger' ? 'admin-btn-danger' : 'admin-btn-primary'}
          style={{ padding: '10px 16px' }}
          disabled={busy}
          onClick={() => {
            void onConfirm();
          }}
        >
          {busy ? 'PROCESSING...' : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}

