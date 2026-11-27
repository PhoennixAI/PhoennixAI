'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  RemoveFormatting,
  Code,
  Eye,
  Check,
  X,
} from 'lucide-react';
import {
  looksLikeEmailHtml,
  sanitizeDocumentHtml,
  sanitizeRichHtml,
} from '@/lib/sanitize-html';

interface RichTextEditorProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: string;
  disabled?: boolean;
  mode?: 'rich' | 'email' | 'html';
}

interface FormatState {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  h3: boolean;
  ul: boolean;
  ol: boolean;
  quote: boolean;
}

const INITIAL_FORMATS: FormatState = {
  bold: false,
  italic: false,
  underline: false,
  h3: false,
  ul: false,
  ol: false,
  quote: false,
};

/**
 * Accessible flat rich-text editor using a native toolbar pattern (focusgroup + roving
 * tabindex fallback) and strict allowlist HTML sanitization on change and paste.
 */
export default function RichTextEditor({
  id,
  label = 'Rich text editor',
  value,
  onChange,
  placeholder = 'Write structured content...',
  minHeight = '140px',
  disabled = false,
  mode = 'rich',
}: RichTextEditorProps) {
  const generatedId = useId();
  const editorId = id || generatedId;
  const editorRef = useRef<HTMLDivElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const isHtmlCapable = mode === 'email' || mode === 'html';
  const sanitizeValue = useCallback(
    (raw: string) => (isHtmlCapable ? sanitizeDocumentHtml(raw) : sanitizeRichHtml(raw)),
    [isHtmlCapable]
  );
  const lastEmittedRef = useRef<string>(sanitizeValue(value || ''));

  const [formats, setFormats] = useState<FormatState>(INITIAL_FORMATS);
  const [linkBarOpen, setLinkBarOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('https://');
  const [statusMsg, setStatusMsg] = useState('');
  const [editorView, setEditorView] = useState<'visual' | 'html'>('visual');

  // Sync incoming external value changes or visual mode switch without clobbering active typing cursor
  useEffect(() => {
    if (editorView !== 'visual') return;
    const el = editorRef.current;
    if (!el) return;
    const normalized = sanitizeValue(value || '');
    const isFocused = typeof document !== 'undefined' && document.activeElement === el;
    if (normalized !== lastEmittedRef.current || (!isFocused && el.innerHTML !== normalized)) {
      el.innerHTML = normalized;
      lastEmittedRef.current = normalized;
    }
  }, [value, editorView, sanitizeValue]);

  // Roving tabindex keyboard fallback when browser lacks native focusgroup
  useEffect(() => {
    const bar = toolbarRef.current;
    if (!bar || 'focusGroup' in HTMLElement.prototype) return;

    const getItems = () => Array.from(bar.querySelectorAll<HTMLButtonElement>('button[type="button"]'));
    const initItems = getItems();
    initItems.forEach((btn, idx) => {
      btn.tabIndex = idx === 0 ? 0 : -1;
    });

    const onFocusIn = (e: FocusEvent) => {
      const items = getItems();
      const target = e.target as HTMLElement | null;
      if (target && items.includes(target as HTMLButtonElement)) {
        items.forEach((btn) => {
          btn.tabIndex = btn === target ? 0 : -1;
        });
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const items = getItems();
      const idx = items.indexOf(document.activeElement as HTMLButtonElement);
      if (idx === -1 || items.length === 0) return;

      const rtl = getComputedStyle(bar).direction === 'rtl';
      let nextIdx: number | null = null;
      if (e.key === 'ArrowRight') nextIdx = (idx + (rtl ? -1 : 1) + items.length) % items.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx + (rtl ? 1 : -1) + items.length) % items.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = items.length - 1;

      if (nextIdx !== null) {
        e.preventDefault();
        items.forEach((btn, i) => {
          btn.tabIndex = i === nextIdx ? 0 : -1;
        });
        items[nextIdx]?.focus();
      }
    };

    bar.addEventListener('focusin', onFocusIn);
    bar.addEventListener('keydown', onKeyDown);
    return () => {
      bar.removeEventListener('focusin', onFocusIn);
      bar.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const refreshFormats = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !el.contains(sel.anchorNode)) {
      return;
    }

    let blockTag = '';
    try {
      blockTag = String(document.queryCommandValue('formatBlock') || '').toLowerCase();
    } catch {
      blockTag = '';
    }

    setFormats({
      bold: Boolean(document.queryCommandState?.('bold')),
      italic: Boolean(document.queryCommandState?.('italic')),
      underline: Boolean(document.queryCommandState?.('underline')),
      ul: Boolean(document.queryCommandState?.('insertUnorderedList')),
      ol: Boolean(document.queryCommandState?.('insertOrderedList')),
      h3: blockTag === 'h3' || blockTag === '<h3>',
      quote: blockTag === 'blockquote' || blockTag === '<blockquote>',
    });
  }, []);

  useEffect(() => {
    document.addEventListener('selectionchange', refreshFormats);
    return () => document.removeEventListener('selectionchange', refreshFormats);
  }, [refreshFormats]);

  const emitChange = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const cleaned = sanitizeValue(el.innerHTML);
    lastEmittedRef.current = cleaned;
    onChange(cleaned);
  }, [onChange, sanitizeValue]);

  const execFormat = (command: string, commandValue?: string) => {
    if (disabled) return;
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    try {
      document.execCommand(command, false, commandValue);
    } catch {
      // Ignore unsupported execCommand calls cleanly
    }
    refreshFormats();
    emitChange();
  };

  const toggleBlock = (tag: 'H3' | 'BLOCKQUOTE') => {
    if (disabled) return;
    const currentActive = tag === 'H3' ? formats.h3 : formats.quote;
    execFormat('formatBlock', currentActive ? 'P' : tag);
  };

  const handleOpenLinkBar = () => {
    if (disabled) return;
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
    setLinkUrl('https://');
    setLinkBarOpen((prev) => !prev);
  };

  const handleInsertLink = () => {
    const url = linkUrl.trim();
    if (!url) {
      setLinkBarOpen(false);
      return;
    }
    const el = editorRef.current;
    if (el) {
      el.focus();
      if (savedRangeRef.current) {
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(savedRangeRef.current);
      }
      document.execCommand('createLink', false, url);
      emitChange();
      setStatusMsg('Link inserted');
    }
    savedRangeRef.current = null;
    setLinkBarOpen(false);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (disabled) return;
    const el = editorRef.current;
    if (!el) return;

    const htmlData = e.clipboardData.getData('text/html');
    const plainData = e.clipboardData.getData('text/plain');
    const rawCandidate =
      isHtmlCapable && plainData && looksLikeEmailHtml(plainData)
        ? plainData
        : htmlData || plainData;
    const safeHtml = sanitizeValue(rawCandidate);
    if (!safeHtml) return;

    const sel = window.getSelection();
    const fullTextLen = (el.textContent || '').trim().length;
    const selectedTextLen = sel ? sel.toString().trim().length : 0;
    const replacesEntireEditor =
      fullTextLen === 0 || (selectedTextLen > 0 && selectedTextLen >= fullTextLen);

    if (replacesEntireEditor) {
      el.innerHTML = safeHtml;
      lastEmittedRef.current = safeHtml;
      onChange(safeHtml);
      return;
    }

    if (sel && sel.rangeCount > 0 && el.contains(sel.anchorNode)) {
      try {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        const fragment = range.createContextualFragment(safeHtml);
        const lastInserted = fragment.lastChild;
        range.insertNode(fragment);
        if (lastInserted) {
          range.setStartAfter(lastInserted);
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
        }
        emitChange();
        return;
      } catch {
        // Fall through to execCommand fallback
      }
    }

    document.execCommand('insertHTML', false, safeHtml);
    emitChange();
  };

  return (
    <div className="admin-rte-wrap" data-disabled={disabled ? 'true' : 'false'}>
      {!disabled && (
        <div
          ref={toolbarRef}
          role="toolbar"
          aria-label={`${label} formatting toolbar`}
          aria-controls={editorId}
          className="admin-rte-toolbar"
          style={{ justifyContent: 'space-between' }}
          {...({ focusgroup: 'toolbar wrap' } as Record<string, unknown>)}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
            {editorView === 'visual' ? (
              <>
                <div role="group" aria-label="Text emphasis" className="admin-rte-group">
                  <button
                    type="button"
                    className="admin-rte-btn"
                    aria-pressed={formats.bold}
                    aria-label="Bold"
                    title="Bold"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat('bold')}
                  >
                    <Bold size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="admin-rte-btn"
                    aria-pressed={formats.italic}
                    aria-label="Italic"
                    title="Italic"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat('italic')}
                  >
                    <Italic size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="admin-rte-btn"
                    aria-pressed={formats.underline}
                    aria-label="Underline"
                    title="Underline"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat('underline')}
                  >
                    <Underline size={14} aria-hidden="true" />
                  </button>
                </div>

                <span role="separator" aria-orientation="vertical" className="admin-rte-sep" />

                <div role="group" aria-label="Structure" className="admin-rte-group">
                  <button
                    type="button"
                    className="admin-rte-btn"
                    aria-pressed={formats.h3}
                    aria-label="Subheading"
                    title="Subheading"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => toggleBlock('H3')}
                  >
                    <Heading3 size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="admin-rte-btn"
                    aria-pressed={formats.ul}
                    aria-label="Bulleted list"
                    title="Bulleted list"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat('insertUnorderedList')}
                  >
                    <List size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="admin-rte-btn"
                    aria-pressed={formats.ol}
                    aria-label="Numbered list"
                    title="Numbered list"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execFormat('insertOrderedList')}
                  >
                    <ListOrdered size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="admin-rte-btn"
                    aria-pressed={formats.quote}
                    aria-label="Blockquote"
                    title="Blockquote"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => toggleBlock('BLOCKQUOTE')}
                  >
                    <Quote size={14} aria-hidden="true" />
                  </button>
                </div>

                <span role="separator" aria-orientation="vertical" className="admin-rte-sep" />

                <div role="group" aria-label="Actions" className="admin-rte-group">
                  <button
                    type="button"
                    className="admin-rte-btn"
                    aria-label="Insert link"
                    title="Insert link"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={handleOpenLinkBar}
                  >
                    <Link2 size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="admin-rte-btn"
                    aria-label="Clear formatting"
                    title="Clear formatting"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      execFormat('removeFormat');
                      execFormat('formatBlock', 'P');
                      setStatusMsg('Formatting cleared');
                    }}
                  >
                    <RemoveFormatting size={14} aria-hidden="true" />
                  </button>
                </div>
              </>
            ) : (
              <span
                style={{
                  fontFamily: "'Fira Code', var(--font-mono)",
                  fontSize: '0.7rem',
                  color: 'var(--text-muted)',
                  paddingLeft: '4px',
                }}
              >
                {mode === 'email'
                  ? 'PASTE OR EDIT SAFE EMAIL HTML SOURCE'
                  : 'PASTE OR EDIT SAFE HTML SOURCE'}
              </span>
            )}
          </div>

          {isHtmlCapable && (
            <div role="group" aria-label="Editor view" className="admin-rte-mode-tabs">
              <button
                type="button"
                className="admin-rte-mode-btn"
                aria-pressed={editorView === 'visual'}
                onClick={() => {
                  const sanitized = sanitizeValue(value || '');
                  lastEmittedRef.current = sanitized;
                  onChange(sanitized);
                  setLinkBarOpen(false);
                  setEditorView('visual');
                }}
              >
                <Eye size={12} aria-hidden="true" /> Visual
              </button>
              <button
                type="button"
                className="admin-rte-mode-btn"
                aria-pressed={editorView === 'html'}
                onClick={() => {
                  setLinkBarOpen(false);
                  setEditorView('html');
                }}
              >
                <Code size={12} aria-hidden="true" /> HTML Source
              </button>
            </div>
          )}
        </div>
      )}

      {linkBarOpen && !disabled && (
        <div className="admin-rte-linkbar">
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://phoennixai.com/..."
            className="admin-input"
            style={{ padding: '6px 10px', fontSize: '0.84rem' }}
            aria-label="Target URL for selected text"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleInsertLink();
              } else if (e.key === 'Escape') {
                setLinkBarOpen(false);
              }
            }}
          />
          <button
            type="button"
            className="admin-btn-primary"
            style={{ padding: '6px 10px' }}
            onClick={handleInsertLink}
          >
            <Check size={13} /> Apply
          </button>
          <button
            type="button"
            className="admin-btn-secondary"
            style={{ padding: '6px 9px' }}
            onClick={() => setLinkBarOpen(false)}
            aria-label="Cancel link"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {editorView === 'visual' ? (
        <div
          id={editorId}
          ref={editorRef}
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          contentEditable={!disabled}
          suppressContentEditableWarning
          data-placeholder={placeholder}
          className="admin-rte-surface"
          style={{ minHeight }}
          onInput={emitChange}
          onBlur={emitChange}
          onPaste={handlePaste}
          onKeyUp={refreshFormats}
          onMouseUp={refreshFormats}
        />
      ) : (
        <textarea
          id={editorId}
          aria-label={`${label} HTML source`}
          spellCheck={false}
          disabled={disabled}
          value={value}
          onChange={(e) => {
            lastEmittedRef.current = e.target.value;
            onChange(e.target.value);
          }}
          onBlur={() => {
            const sanitized = sanitizeValue(value || '');
            lastEmittedRef.current = sanitized;
            onChange(sanitized);
          }}
          placeholder={
            mode === 'email'
              ? '<p>Paste raw HTML email markup here...</p>'
              : '<section><h2>Section Title</h2><p>Paste raw HTML markup here...</p></section>'
          }
          className="admin-rte-source"
          style={{ minHeight }}
        />
      )}

      <p role="status" className="admin-sr-only">
        {statusMsg}
      </p>
    </div>
  );
}

