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
  Image as ImageIcon,
  Table2,
  Upload,
  RemoveFormatting,
  Code,
  Eye,
  Check,
  X,
} from 'lucide-react';
import {
  looksLikeDocumentHtml,
  looksLikeEmailHtml,
  sanitizeDocumentHtml,
  sanitizeEmailHtml,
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
  enableMediaTools?: boolean;
  allowHtmlSource?: boolean;
  onUploadImage?: (file: File) => Promise<string | null>;
}

interface FormatState {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  h3: boolean;
  ul: boolean;
  ol: boolean;
  quote: boolean;
  table: boolean;
}

const INITIAL_FORMATS: FormatState = {
  bold: false,
  italic: false,
  underline: false,
  h3: false,
  ul: false,
  ol: false,
  quote: false,
  table: false,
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
  enableMediaTools = false,
  allowHtmlSource = false,
  onUploadImage,
}: RichTextEditorProps) {
  const generatedId = useId();
  const editorId = id || generatedId;
  const editorRef = useRef<HTMLDivElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const imageFileInputRef = useRef<HTMLInputElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const isHtmlCapable = mode === 'email' || mode === 'html' || allowHtmlSource;
  const sanitizeValue = useCallback(
    (raw: string) => {
      if (mode === 'html') return sanitizeDocumentHtml(raw);
      if (mode === 'email') return sanitizeEmailHtml(raw);
      return sanitizeRichHtml(raw);
    },
    [mode]
  );
  const lastEmittedRef = useRef<string>(sanitizeValue(value || ''));

  const [formats, setFormats] = useState<FormatState>(INITIAL_FORMATS);
  const [linkBarOpen, setLinkBarOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('https://');
  const [imageBarOpen, setImageBarOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [imageCaption, setImageCaption] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [tableBarOpen, setTableBarOpen] = useState(false);
  const [tableCols, setTableCols] = useState(3);
  const [tableRows, setTableRows] = useState(3);
  const [tableHasHeader, setTableHasHeader] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');
  const [editorView, setEditorView] = useState<'visual' | 'html'>('visual');

  // Sync incoming external value changes or visual mode switch without clobbering active typing cursor
  useEffect(() => {
    if (editorView !== 'visual') return;
    const el = editorRef.current;
    if (!el) return;
    const normalized = sanitizeValue(value || '');
    const isFocused = typeof document !== 'undefined' && document.activeElement === el;
    if (normalized !== lastEmittedRef.current || (!isFocused && sanitizeValue(el.innerHTML) !== normalized)) {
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

    const anchorEl =
      sel.anchorNode instanceof Element ? sel.anchorNode : sel.anchorNode?.parentElement;

    setFormats({
      bold: Boolean(document.queryCommandState?.('bold')),
      italic: Boolean(document.queryCommandState?.('italic')),
      underline: Boolean(document.queryCommandState?.('underline')),
      ul: Boolean(document.queryCommandState?.('insertUnorderedList')),
      ol: Boolean(document.queryCommandState?.('insertOrderedList')),
      h3: blockTag === 'h3' || blockTag === '<h3>',
      quote: blockTag === 'blockquote' || blockTag === '<blockquote>',
      table: Boolean(anchorEl?.closest('table')),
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

  const saveCurrentSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const insertHtmlAtCursor = (rawHtml: string) => {
    const safeHtml = sanitizeValue(rawHtml);
    const el = editorRef.current;
    if (!el || !safeHtml) return;
    el.focus();
    const sel = window.getSelection();
    if (savedRangeRef.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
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
        savedRangeRef.current = null;
        return;
      } catch {
        // Fall through to execCommand fallback
      }
    }

    document.execCommand('insertHTML', false, safeHtml);
    emitChange();
    savedRangeRef.current = null;
  };

  const handleOpenLinkBar = () => {
    if (disabled) return;
    saveCurrentSelection();
    setImageBarOpen(false);
    setTableBarOpen(false);
    setLinkUrl('https://');
    setLinkBarOpen((prev) => !prev);
  };

  const handleOpenImageBar = () => {
    if (disabled) return;
    saveCurrentSelection();
    setLinkBarOpen(false);
    setTableBarOpen(false);
    setImageUrl('');
    setImageAlt('');
    setImageCaption('');
    setImageBarOpen((prev) => !prev);
  };

  const handleOpenTableBar = () => {
    if (disabled) return;
    saveCurrentSelection();
    setLinkBarOpen(false);
    setImageBarOpen(false);
    setTableCols(3);
    setTableRows(3);
    setTableHasHeader(true);
    setTableBarOpen((prev) => !prev);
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

  const handleImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUploadImage) return;
    setUploadingImage(true);
    try {
      const uploadedUrl = await onUploadImage(file);
      if (uploadedUrl) {
        setImageUrl(uploadedUrl);
        if (!imageAlt.trim()) {
          const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
          setImageAlt(cleanName);
        }
        setStatusMsg('Image uploaded');
      }
    } finally {
      setUploadingImage(false);
      if (imageFileInputRef.current) {
        imageFileInputRef.current.value = '';
      }
    }
  };

  const handleInsertImage = () => {
    const src = imageUrl.trim();
    if (!src) {
      setImageBarOpen(false);
      return;
    }
    const altEscaped = imageAlt.trim().replace(/"/g, '&quot;');
    const captionTrimmed = imageCaption.trim();
    const snippet = captionTrimmed
      ? `<figure><img src="${src}" alt="${altEscaped}" /><figcaption>${captionTrimmed.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</figcaption></figure><p><br></p>`
      : `<figure><img src="${src}" alt="${altEscaped}" /></figure><p><br></p>`;

    insertHtmlAtCursor(snippet);
    setStatusMsg('Image inserted');
    setImageBarOpen(false);
  };

  const handleInsertTable = () => {
    const cols = Math.min(6, Math.max(1, Number(tableCols) || 3));
    const rows = Math.min(12, Math.max(1, Number(tableRows) || 3));
    const headerRow = tableHasHeader
      ? `<thead><tr>${Array.from({ length: cols }, (_, c) => `<th>Header ${c + 1}</th>`).join('')}</tr></thead>`
      : '';
    const bodyRowCount = tableHasHeader ? Math.max(1, rows - 1) : rows;
    const bodyRows = Array.from(
      { length: bodyRowCount },
      () => `<tr>${Array.from({ length: cols }, () => '<td>Cell</td>').join('')}</tr>`
    ).join('');
    insertHtmlAtCursor(`<table>${headerRow}<tbody>${bodyRows}</tbody></table><p><br></p>`);
    setStatusMsg('Table inserted');
    setTableBarOpen(false);
  };

  const mutateActiveTable = (action: 'add-row' | 'add-col' | 'del-row' | 'del-table') => {
    const el = editorRef.current;
    const sel = window.getSelection();
    if (!el || !sel || sel.rangeCount === 0) return;
    const node = sel.anchorNode instanceof Element ? sel.anchorNode : sel.anchorNode?.parentElement;
    const table = node?.closest('table');
    if (!table || !el.contains(table)) return;

    if (action === 'del-table') {
      table.remove();
      emitChange();
      refreshFormats();
      return;
    }

    const currentRow = node?.closest('tr');
    if (action === 'add-row') {
      const targetBody = table.querySelector('tbody') || table;
      const colCount =
        currentRow?.children.length || table.querySelector('tr')?.children.length || 2;
      const newRow = document.createElement('tr');
      for (let i = 0; i < colCount; i += 1) {
        const td = document.createElement('td');
        td.textContent = 'Cell';
        newRow.appendChild(td);
      }
      if (currentRow && currentRow.parentElement === targetBody) {
        currentRow.insertAdjacentElement('afterend', newRow);
      } else {
        targetBody.appendChild(newRow);
      }
    } else if (action === 'add-col') {
      table.querySelectorAll('tr').forEach((tr) => {
        const isHeader = Boolean(tr.closest('thead')) || tr.firstElementChild?.tagName === 'TH';
        const cell = document.createElement(isHeader ? 'th' : 'td');
        cell.textContent = isHeader ? 'Header' : 'Cell';
        tr.appendChild(cell);
      });
    } else if (action === 'del-row' && currentRow) {
      if (table.querySelectorAll('tr').length <= 1) {
        table.remove();
      } else {
        currentRow.remove();
      }
    }

    emitChange();
    refreshFormats();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (disabled) return;
    const el = editorRef.current;
    if (!el) return;

    const htmlData = e.clipboardData.getData('text/html');
    const plainData = e.clipboardData.getData('text/plain');
    const plainLooksLikeHtml =
      isHtmlCapable &&
      Boolean(plainData) &&
      (mode === 'html' ? looksLikeDocumentHtml(plainData) : looksLikeEmailHtml(plainData));
    const rawCandidate = plainLooksLikeHtml ? plainData : htmlData || plainData;
    const safeHtml = sanitizeValue(rawCandidate);
    if (!safeHtml) return;

    const sel = window.getSelection();
    const fullTextLen = (el.textContent || '').trim().length;
    const hasMediaNodes = Boolean(el.querySelector('iframe, img, hr, table'));
    const selectedTextLen = sel ? sel.toString().trim().length : 0;
    const replacesEntireEditor =
      (fullTextLen === 0 && !hasMediaNodes) ||
      (selectedTextLen > 0 && selectedTextLen >= fullTextLen);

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
                    aria-pressed={linkBarOpen}
                    aria-label="Insert link"
                    title="Insert link"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={handleOpenLinkBar}
                  >
                    <Link2 size={14} aria-hidden="true" />
                  </button>
                  {enableMediaTools && (
                    <>
                      <button
                        type="button"
                        className="admin-rte-btn"
                        aria-pressed={imageBarOpen}
                        aria-label="Insert image"
                        title="Insert image"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={handleOpenImageBar}
                      >
                        <ImageIcon size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="admin-rte-btn"
                        aria-pressed={tableBarOpen}
                        aria-label="Insert table"
                        title="Insert table"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={handleOpenTableBar}
                      >
                        <Table2 size={14} aria-hidden="true" />
                      </button>
                    </>
                  )}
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
                  if (editorView === 'visual') {
                    emitChange();
                  }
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

      {linkBarOpen && !disabled && editorView === 'visual' && (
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

      {imageBarOpen && !disabled && editorView === 'visual' && (
        <div className="admin-rte-mediabar">
          <div className="admin-rte-mediabar-row">
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="/assets/... or /api/uploads/blog/... or https://..."
              className="admin-input"
              style={{ flex: '1 1 220px', padding: '6px 10px', fontSize: '0.84rem' }}
              aria-label="Image URL or asset path"
            />
            {onUploadImage && (
              <>
                <input
                  ref={imageFileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleImageFileSelect}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  className="admin-btn-secondary"
                  style={{ padding: '6px 10px' }}
                  disabled={uploadingImage}
                  onClick={() => imageFileInputRef.current?.click()}
                >
                  <Upload size={13} /> {uploadingImage ? 'Uploading...' : 'Upload'}
                </button>
              </>
            )}
          </div>
          <div className="admin-rte-mediabar-row">
            <input
              type="text"
              value={imageAlt}
              onChange={(e) => setImageAlt(e.target.value)}
              placeholder="Alt text (accessibility description)"
              className="admin-input"
              style={{ flex: '1 1 180px', padding: '6px 10px', fontSize: '0.84rem' }}
              aria-label="Image alt text"
            />
            <input
              type="text"
              value={imageCaption}
              onChange={(e) => setImageCaption(e.target.value)}
              placeholder="Optional caption"
              className="admin-input"
              style={{ flex: '1 1 160px', padding: '6px 10px', fontSize: '0.84rem' }}
              aria-label="Optional image caption"
            />
            <button
              type="button"
              className="admin-btn-primary"
              style={{ padding: '6px 10px' }}
              disabled={!imageUrl.trim() || uploadingImage}
              onClick={handleInsertImage}
            >
              <Check size={13} /> Insert
            </button>
            <button
              type="button"
              className="admin-btn-secondary"
              style={{ padding: '6px 9px' }}
              onClick={() => setImageBarOpen(false)}
              aria-label="Cancel image insertion"
            >
              <X size={13} />
            </button>
          </div>
        </div>
      )}

      {tableBarOpen && !disabled && editorView === 'visual' && (
        <div className="admin-rte-linkbar" style={{ flexWrap: 'wrap' }}>
          <label className="admin-rte-inline-field">
            <span>Cols</span>
            <input
              type="number"
              min={1}
              max={6}
              value={tableCols}
              onChange={(e) => setTableCols(Number(e.target.value))}
              className="admin-input"
              style={{ width: '64px', padding: '5px 8px', fontSize: '0.84rem' }}
            />
          </label>
          <label className="admin-rte-inline-field">
            <span>Rows</span>
            <input
              type="number"
              min={1}
              max={12}
              value={tableRows}
              onChange={(e) => setTableRows(Number(e.target.value))}
              className="admin-input"
              style={{ width: '64px', padding: '5px 8px', fontSize: '0.84rem' }}
            />
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem' }}>
            <input
              type="checkbox"
              checked={tableHasHeader}
              onChange={(e) => setTableHasHeader(e.target.checked)}
            />
            <span>Header row</span>
          </label>
          <button
            type="button"
            className="admin-btn-primary"
            style={{ padding: '6px 10px' }}
            onClick={handleInsertTable}
          >
            <Check size={13} /> Insert Table
          </button>
          <button
            type="button"
            className="admin-btn-secondary"
            style={{ padding: '6px 9px' }}
            onClick={() => setTableBarOpen(false)}
            aria-label="Cancel table insertion"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {formats.table && !disabled && editorView === 'visual' && (
        <div className="admin-rte-tablebar">
          <span className="admin-rte-tablebar-label">TABLE TOOLS:</span>
          <button
            type="button"
            className="admin-btn-secondary"
            style={{ padding: '3px 8px', fontSize: '0.72rem' }}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => mutateActiveTable('add-row')}
          >
            + Row
          </button>
          <button
            type="button"
            className="admin-btn-secondary"
            style={{ padding: '3px 8px', fontSize: '0.72rem' }}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => mutateActiveTable('add-col')}
          >
            + Column
          </button>
          <button
            type="button"
            className="admin-btn-secondary"
            style={{ padding: '3px 8px', fontSize: '0.72rem' }}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => mutateActiveTable('del-row')}
          >
            Remove Row
          </button>
          <button
            type="button"
            className="admin-btn-danger"
            style={{ padding: '3px 8px', fontSize: '0.72rem' }}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => mutateActiveTable('del-table')}
          >
            Delete Table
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
          onBlur={(e) => {
            const sanitized = sanitizeValue(e.currentTarget.value || '');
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

