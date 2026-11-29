'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Filter, X } from 'lucide-react';

interface TimelineFilterPopoverProps {
  idPrefix: string;
  dateFrom: string;
  dateTo: string;
  onChangeDateFrom: (val: string) => void;
  onChangeDateTo: (val: string) => void;
  onApplyPreset: (days: number | null) => void;
  style?: React.CSSProperties;
}

type ActivePreset = '0' | '7' | '30' | 'custom' | null;

function getIsoDateOffset(days: number): string {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - days);
  return start.toISOString().slice(0, 10);
}

function getActivePreset(dateFrom: string, dateTo: string): ActivePreset {
  if (!dateFrom && !dateTo) return null;
  const todayStr = getIsoDateOffset(0);
  if (dateFrom === todayStr && dateTo === todayStr) return '0';
  if (dateFrom === getIsoDateOffset(7) && dateTo === todayStr) return '7';
  if (dateFrom === getIsoDateOffset(30) && dateTo === todayStr) return '30';
  return 'custom';
}

function getPresetBadgeLabel(preset: ActivePreset): string {
  if (preset === '0') return 'Today';
  if (preset === '7') return '7D';
  if (preset === '30') return '30D';
  if (preset === 'custom') return 'Custom';
  return '';
}

function supportsNativePopover(): boolean {
  return typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');
}

function supportsAnchorPositioning(): boolean {
  return (
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('position-area: block-end')
  );
}

export default function TimelineFilterPopover({
  idPrefix,
  dateFrom,
  dateTo,
  onChangeDateFrom,
  onChangeDateTo,
  onApplyPreset,
  style,
}: TimelineFilterPopoverProps) {
  const reactId = useId();
  const popoverId = `${idPrefix}-filter-popover-${reactId.replace(/:/g, '')}`;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [legacyOpen, setLegacyOpen] = useState(false);

  const effectiveOpen = isOpen || legacyOpen;
  const activePreset = getActivePreset(dateFrom, dateTo);
  const hasActiveFilter = Boolean(dateFrom || dateTo);
  const badgeLabel = getPresetBadgeLabel(activePreset);

  const clearFallbackPosition = useCallback(() => {
    const el = popoverRef.current;
    if (!el) return;
    el.style.position = '';
    el.style.inset = '';
    el.style.margin = '';
    el.style.top = '';
    el.style.left = '';
  }, []);

  const updateFallbackPosition = useCallback(() => {
    if (supportsAnchorPositioning()) return;
    const trigger = triggerRef.current;
    const el = popoverRef.current;
    if (!trigger || !el) return;

    el.style.position = 'fixed';
    el.style.inset = 'auto';
    el.style.margin = '0';

    const triggerRect = trigger.getBoundingClientRect();
    const popRect = el.getBoundingClientRect();
    const pad = 8;
    const gap = 6;

    const fitsBelow = triggerRect.bottom + gap + popRect.height <= window.innerHeight - pad;
    const top = fitsBelow
      ? triggerRect.bottom + gap
      : Math.max(pad, triggerRect.top - gap - popRect.height);

    const preferredLeft = triggerRect.right - popRect.width;
    const maxLeft = Math.max(pad, window.innerWidth - popRect.width - pad);
    const left = Math.min(Math.max(pad, preferredLeft), maxLeft);

    el.style.top = `${Math.round(top)}px`;
    el.style.left = `${Math.round(left)}px`;
  }, []);

  useEffect(() => {
    const el = popoverRef.current;
    if (!el) return;

    const handleToggle = (e: Event) => {
      const evt = e as Event & { newState?: string };
      const nextOpen = evt.newState === 'open';
      setIsOpen(nextOpen);
      if (nextOpen) {
        if (!supportsAnchorPositioning()) {
          requestAnimationFrame(() => updateFallbackPosition());
        }
      } else {
        clearFallbackPosition();
      }
    };

    el.addEventListener('toggle', handleToggle);
    return () => {
      el.removeEventListener('toggle', handleToggle);
    };
  }, [updateFallbackPosition, clearFallbackPosition]);

  useEffect(() => {
    if (!effectiveOpen) return;

    const handleReposition = () => {
      if (!supportsAnchorPositioning()) {
        updateFallbackPosition();
      }
    };

    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [effectiveOpen, updateFallbackPosition]);

  useEffect(() => {
    if (!legacyOpen) return;

    requestAnimationFrame(() => updateFallbackPosition());

    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setLegacyOpen(false);
        clearFallbackPosition();
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLegacyOpen(false);
        clearFallbackPosition();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [legacyOpen, updateFallbackPosition, clearFallbackPosition]);

  const handleLegacyToggle = () => {
    if (supportsNativePopover()) return;
    setLegacyOpen((prev) => {
      const next = !prev;
      if (!next) clearFallbackPosition();
      return next;
    });
  };

  const handleLegacyClose = () => {
    if (supportsNativePopover()) return;
    setLegacyOpen(false);
    clearFallbackPosition();
  };

  return (
    <div ref={containerRef} className="admin-filter-control">
      <button
        ref={triggerRef}
        type="button"
        popoverTarget={popoverId}
        aria-expanded={effectiveOpen}
        aria-controls={popoverId}
        aria-label={hasActiveFilter ? `Timeline filter active: ${badgeLabel}` : 'Filter by date range'}
        className={`admin-filter-trigger ${hasActiveFilter ? 'is-active' : ''}`}
        style={style}
        onClick={handleLegacyToggle}
      >
        <Filter size={14} aria-hidden="true" />
        <span>Filter</span>
        {hasActiveFilter && (
          <span className="admin-filter-trigger-badge">{badgeLabel}</span>
        )}
      </button>

      <div
        ref={popoverRef}
        id={popoverId}
        popover="auto"
        className={`admin-filter-popover${legacyOpen ? ' :popover-open' : ''}`}
        aria-label="Date range filters"
      >
        <div className="admin-filter-popover-header">
          <span className="admin-filter-popover-title">TIMELINE FILTER</span>
          <div className="admin-filter-popover-header-actions">
            {hasActiveFilter && (
              <button
                type="button"
                className="admin-inline-link"
                onClick={() => onApplyPreset(null)}
              >
                Clear
              </button>
            )}
            <button
              type="button"
              className="admin-filter-popover-close"
              popoverTarget={popoverId}
              popoverTargetAction="hide"
              onClick={handleLegacyClose}
              aria-label="Close filters"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        <div className="admin-filter-popover-section">
          <div className="admin-filter-popover-label">QUICK RANGE</div>
          <div className="admin-filter-popover-presets">
            <button
              type="button"
              className={`admin-filter-pill ${activePreset === '0' ? 'active' : ''}`}
              onClick={() => onApplyPreset(0)}
            >
              Today
            </button>
            <button
              type="button"
              className={`admin-filter-pill ${activePreset === '7' ? 'active' : ''}`}
              onClick={() => onApplyPreset(7)}
            >
              7D
            </button>
            <button
              type="button"
              className={`admin-filter-pill ${activePreset === '30' ? 'active' : ''}`}
              onClick={() => onApplyPreset(30)}
            >
              30D
            </button>
          </div>
        </div>

        <div className="admin-filter-popover-section">
          <div className="admin-filter-popover-label">CUSTOM RANGE</div>
          <div className="admin-filter-popover-dates">
            <div className="admin-date-field">
              <label htmlFor={`${idPrefix}-from-date`}>From</label>
              <input
                id={`${idPrefix}-from-date`}
                type="date"
                value={dateFrom}
                onChange={(e) => onChangeDateFrom(e.target.value)}
              />
            </div>
            <div className="admin-date-field">
              <label htmlFor={`${idPrefix}-to-date`}>To</label>
              <input
                id={`${idPrefix}-to-date`}
                type="date"
                value={dateTo}
                onChange={(e) => onChangeDateTo(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="admin-filter-popover-footer">
          <span className="admin-filter-range-summary">
            {hasActiveFilter ? `${dateFrom || 'Any'} → ${dateTo || 'Now'}` : 'All dates'}
          </span>
          <button
            type="button"
            className="admin-btn-secondary admin-filter-done-btn"
            popoverTarget={popoverId}
            popoverTargetAction="hide"
            onClick={handleLegacyClose}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

