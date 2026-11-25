'use client';

import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface AdminDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string;
  overflowVisible?: boolean;
}

/** Native top-layer modal dialog with declarative closedby="any" and Safari click-outside fallback. */
export default function AdminDialog({
  open,
  onClose,
  title,
  children,
  footer,
  maxWidth = '680px',
  overflowVisible = false,
}: AdminDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.returnValue = '';
        dialog.showModal();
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
      if (pressedOutside && outside(event)) {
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
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={`admin-dialog ${overflowVisible ? 'admin-dialog-overflow-visible' : ''}`}
      style={{
        width: `min(${maxWidth}, calc(100vw - 32px))`,
        ...(overflowVisible ? { overflow: 'visible' } : {}),
      }}
      aria-labelledby={titleId}
      onClose={onClose}
      {...({ closedby: 'any' } as Record<string, unknown>)}
    >
      <div className="admin-dialog-header">
        <h2 id={titleId} className="admin-dialog-title">
          {title}
        </h2>
        <button
          type="button"
          className="admin-btn-secondary"
          style={{ padding: '6px 9px' }}
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X size={15} />
        </button>
      </div>

      <div
        className="admin-dialog-body"
        style={overflowVisible ? { overflow: 'visible' } : undefined}
      >
        {children}
      </div>

      {footer && <div className="admin-dialog-footer">{footer}</div>}
    </dialog>
  );
}

