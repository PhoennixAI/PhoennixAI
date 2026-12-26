'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import {
  DOCUMENT_HTML_ALLOWED_TAGS,
  sanitizeDocumentHtml,
  sanitizeRichHtml,
} from '@/lib/sanitize-html';

interface SafeRichContentProps {
  html: string;
  className?: string;
  mode?: 'rich' | 'html';
}

const RICH_SANITIZER_CONFIG = {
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
    'hr',
    'figure',
    'figcaption',
    'img',
    'table',
    'caption',
    'colgroup',
    'col',
    'thead',
    'tbody',
    'tfoot',
    'tr',
    'th',
    'td',
  ],
  attributes: ['href', 'target', 'rel', 'src', 'alt', 'width', 'height', 'align', 'colspan', 'rowspan'],
};

/**
 * Displays sanitized rich HTML safely, preferring native Element.setHTML()
 * in rich mode and strict allowlist serialization in html document mode
 * so safe inline styles and table/anchor attributes are preserved.
 */
export default function SafeRichContent({
  html,
  className = '',
  mode = 'rich',
}: SafeRichContentProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const safeHtml = useMemo(
    () => (mode === 'html' ? sanitizeDocumentHtml(html || '') : sanitizeRichHtml(html || '')),
    [html, mode]
  );

  useEffect(() => {
    if (mode === 'html') return;
    const el = containerRef.current;
    if (!el) return;

    if (
      'setHTML' in Element.prototype &&
      typeof (el as unknown as { setHTML?: (h: string, o?: unknown) => void }).setHTML === 'function'
    ) {
      try {
        (el as unknown as { setHTML: (h: string, o?: unknown) => void }).setHTML(safeHtml, {
          sanitizer: RICH_SANITIZER_CONFIG,
        });
        return;
      } catch {
        // Fall back if browser expects a constructed Sanitizer instance
      }
    }

    el.innerHTML = safeHtml;
  }, [safeHtml, mode]);

  return (
    <div
      ref={containerRef}
      className={`rich-content-rendered ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  );
}

