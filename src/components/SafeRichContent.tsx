'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { sanitizeRichHtml } from '@/lib/sanitize-html';

interface SafeRichContentProps {
  html: string;
  className?: string;
}

const SANITIZER_CONFIG = {
  elements: [
    'p',
    'br',
    'b',
    'strong',
    'i',
    'em',
    'u',
    's',
    'ul',
    'ol',
    'li',
    'blockquote',
    'h3',
    'h4',
    'a',
    'code',
    'pre',
  ],
  attributes: ['href', 'target', 'rel'],
};

/**
 * Displays sanitized rich HTML safely, preferring native Element.setHTML()
 * when available and falling back to strict allowlist serialization.
 */
export default function SafeRichContent({ html, className = '' }: SafeRichContentProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const safeHtml = useMemo(() => sanitizeRichHtml(html || ''), [html]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if ('setHTML' in Element.prototype && typeof (el as unknown as { setHTML?: (h: string, o?: unknown) => void }).setHTML === 'function') {
      try {
        (el as unknown as { setHTML: (h: string, o?: unknown) => void }).setHTML(safeHtml, {
          sanitizer: SANITIZER_CONFIG,
        });
        return;
      } catch {
        // Fall back if browser expects a constructed Sanitizer instance
      }
    }

    el.innerHTML = safeHtml;
  }, [safeHtml]);

  return (
    <div
      ref={containerRef}
      className={`rich-content-rendered ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  );
}

