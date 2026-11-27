const ALLOWED_TAGS = new Set([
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
]);

const STRIP_WITH_CONTENT_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'svg',
  'math',
  'noscript',
  'template',
]);

const BLOCK_MAP: Record<string, string> = {
  div: 'p',
  h1: 'h3',
  h2: 'h3',
  h5: 'h4',
  h6: 'h4',
};

const VOID_TAGS = new Set(['br']);

export function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function looksLikeHtml(value: string): boolean {
  return /<(p|br|b|strong|i|em|u|s|ul|ol|li|blockquote|h[1-6]|div|a|code|pre)\b[^>]*>/i.test(
    value
  );
}

/** Validates anchor href values against safe web protocols and relative paths. */
function sanitizeHref(rawHref: string): string | null {
  const cleaned = rawHref
    .replace(/[\u0000-\u0020\u007f]/g, '')
    .trim();
  if (!cleaned) return null;
  if (cleaned.startsWith('/') || cleaned.startsWith('#')) return cleaned;
  try {
    const url = new URL(cleaned);
    if (url.protocol === 'http:' || url.protocol === 'https:' || url.protocol === 'mailto:') {
      return url.toString();
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Normalizes plain text or untrusted HTML into a safe strict-allowlist HTML string.
 * Strips script/style/iframe blocks with their content, all event attributes, and inline styles.
 */
export function sanitizeRichHtml(raw: string): string {
  const input = (raw ?? '').trim();
  if (!input) return '';

  if (!looksLikeHtml(input)) {
    return input
      .split(/\n{2,}/)
      .map((para) => `<p>${escapeHtmlText(para).replace(/\n/g, '<br>')}</p>`)
      .join('');
  }

  // Strip comments and dangerous elements together with their contents
  let working = input.replace(/<!--[\s\S]*?-->/g, '');
  for (const dangerous of STRIP_WITH_CONTENT_TAGS) {
    const blockRe = new RegExp(`<${dangerous}\\b[^>]*>[\\s\\S]*?<\\/${dangerous}>`, 'gi');
    const singleRe = new RegExp(`<${dangerous}\\b[^>]*\\/?>`, 'gi');
    working = working.replace(blockRe, '').replace(singleRe, '');
  }

  const stack: string[] = [];
  let out = '';
  let lastIdx = 0;
  const tagRegex = /<\/?([a-zA-Z0-9:-]+)(\s[^>]*)?\/?>/g;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(working)) !== null) {
    if (match.index > lastIdx) {
      out += escapeHtmlText(decodeBasicEntities(working.slice(lastIdx, match.index)));
    }
    lastIdx = tagRegex.lastIndex;

    const fullTag = match[0];
    const isClosing = fullTag.startsWith('</');
    const isSelfClosing = fullTag.endsWith('/>');
    const rawName = match[1].toLowerCase();
    const mappedName = BLOCK_MAP[rawName] ?? rawName;

    if (!ALLOWED_TAGS.has(mappedName)) {
      continue;
    }

    if (VOID_TAGS.has(mappedName)) {
      if (!isClosing) out += `<${mappedName}>`;
      continue;
    }

    if (isClosing) {
      const stackIdx = stack.lastIndexOf(mappedName);
      if (stackIdx !== -1) {
        for (let i = stack.length - 1; i >= stackIdx; i -= 1) {
          out += `</${stack.pop()}>`;
        }
      }
      continue;
    }

    let attrOut = '';
    if (mappedName === 'a' && match[2]) {
      const hrefMatch = match[2].match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const rawHref = hrefMatch ? hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? '' : '';
      const safeHref = sanitizeHref(decodeBasicEntities(rawHref));
      if (safeHref) {
        const isExternal = safeHref.startsWith('http://') || safeHref.startsWith('https://');
        attrOut = isExternal
          ? ` href="${escapeHtmlText(safeHref)}" target="_blank" rel="noopener noreferrer"`
          : ` href="${escapeHtmlText(safeHref)}"`;
      }
    }

    out += `<${mappedName}${attrOut}>`;
    if (!isSelfClosing) {
      stack.push(mappedName);
    } else {
      out += `</${mappedName}>`;
    }
  }

  if (lastIdx < working.length) {
    out += escapeHtmlText(decodeBasicEntities(working.slice(lastIdx)));
  }

  while (stack.length > 0) {
    out += `</${stack.pop()}>`;
  }

  return out.trim();
}

function decodeBasicEntities(value: string): string {
  return value
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;|&#34;/gi, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&amp;/gi, '&');
}

/** Strips HTML tags cleanly into plain text for search, validation, and card summaries. */
export function stripHtmlToText(raw: string): string {
  if (!raw) return '';
  return decodeBasicEntities(
    raw
      .replace(/<\/(p|li|h[1-6]|blockquote|div|tr|td|th|table|section|header|footer)>/gi, ' ')
      .replace(/<(br|hr)\s*\/?>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

const EMAIL_ALLOWED_TAGS = new Set([
  'p',
  'br',
  'b',
  'strong',
  'i',
  'em',
  'u',
  's',
  'span',
  'div',
  'section',
  'article',
  'main',
  'aside',
  'header',
  'footer',
  'center',
  'hr',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'dl',
  'dt',
  'dd',
  'blockquote',
  'small',
  'mark',
  'sub',
  'sup',
  'figure',
  'figcaption',
  'abbr',
  'time',
  'address',
  'a',
  'code',
  'pre',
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
]);

export const DOCUMENT_HTML_ALLOWED_TAGS = EMAIL_ALLOWED_TAGS;

const EMAIL_STRIP_WITH_CONTENT_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'svg',
  'math',
  'noscript',
  'template',
  'head',
  'title',
  'form',
  'input',
  'button',
  'textarea',
  'select',
  'link',
  'meta',
  'base',
]);

const EMAIL_VOID_TAGS = new Set(['br', 'hr', 'img', 'col']);

const EMAIL_SAFE_STYLE_PROPS = new Set([
  'color',
  'background',
  'background-color',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'text-align',
  'text-decoration',
  'text-transform',
  'text-indent',
  'letter-spacing',
  'line-height',
  'margin',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'padding',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'border',
  'border-top',
  'border-right',
  'border-bottom',
  'border-left',
  'border-color',
  'border-radius',
  'border-collapse',
  'border-spacing',
  'width',
  'min-width',
  'max-width',
  'height',
  'display',
  'gap',
  'flex-direction',
  'align-items',
  'justify-content',
  'vertical-align',
  'list-style',
  'list-style-type',
  'box-sizing',
  'white-space',
  'word-break',
  'opacity',
]);

export function looksLikeEmailHtml(value: string): boolean {
  return /(?:<!doctype\b|<\/?(p|br|b|strong|i|em|u|s|span|div|section|article|main|aside|header|footer|center|hr|h[1-6]|ul|ol|li|dl|dt|dd|blockquote|small|mark|sub|sup|figure|figcaption|abbr|time|address|a|code|pre|img|table|caption|colgroup|col|thead|tbody|tfoot|tr|th|td|html|body)\b[^>]*>)/i.test(
    value
  );
}

/**
 * Unwraps HTML code that was pasted from a syntax-highlighted code block or entity-escaped
 * wrapper (e.g. `<span>&lt;<span>h1</span>&gt;</span>Title...`) when no real structural
 * HTML tags exist in the input.
 */
function unwrapEscapedHtmlIfNeeded(raw: string): string {
  if (!raw.includes('&lt;')) return raw;
  const hasStructuralTags =
    /<(h[1-6]|ul|ol|li|dl|dt|dd|table|thead|tbody|tfoot|tr|th|td|section|article|blockquote|hr|strong|em|b|i|img)\b[^>]*>|<a\s[^>]*href=/i.test(
      raw
    );
  if (hasStructuralTags) return raw;

  const flattened = raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div)>/gi, '\n')
    .replace(/<\/?(span|p|div|pre|code)\b[^>]*>/gi, '');
  const decoded = decodeBasicEntities(flattened).trim();
  return looksLikeEmailHtml(decoded) ? decoded : raw;
}

function readAttrValue(attrStr: string, attrName: string): string | null {
  const re = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const m = attrStr.match(re);
  return m ? m[1] ?? m[2] ?? m[3] ?? '' : null;
}

function sanitizeImageSrc(rawSrc: string): string | null {
  const cleaned = rawSrc.replace(/[\u0000-\u0020\u007f]/g, '').trim();
  if (!cleaned) return null;
  if (cleaned.startsWith('/')) return cleaned;
  try {
    const url = new URL(cleaned);
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return url.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function sanitizeSafeDimension(rawDim: string): string | null {
  const cleaned = rawDim.trim();
  return /^\d{1,4}(px|%)?$/.test(cleaned) ? cleaned : null;
}

function sanitizeSafeEmailStyle(rawStyle: string): string {
  const declarations = rawStyle.split(';');
  const kept: string[] = [];

  for (const decl of declarations) {
    const colonIdx = decl.indexOf(':');
    if (colonIdx === -1) continue;
    const prop = decl.slice(0, colonIdx).trim().toLowerCase();
    const val = decl.slice(colonIdx + 1).trim();
    if (!prop || !val) continue;
    if (!EMAIL_SAFE_STYLE_PROPS.has(prop)) continue;
    if (/url\s*\(|expression\s*\(|javascript:|vbscript:|@import|behavior|-moz-binding|[<>]/i.test(val)) {
      continue;
    }
    kept.push(`${prop}:${val}`);
  }

  return kept.join(';');
}

/**
 * Sanitizes arbitrary HTML or plain text pasted/composed for email campaigns.
 * Preserves structured HTML formatting and safe email CSS while stripping active scripts,
 * event handlers, unsafe URLs, and dangerous elements.
 */
export function sanitizeEmailHtml(raw: string): string {
  const input = unwrapEscapedHtmlIfNeeded((raw ?? '').trim());
  if (!input) return '';

  if (!looksLikeEmailHtml(input)) {
    return input
      .split(/\n{2,}/)
      .map((para) => `<p>${escapeHtmlText(para).replace(/\n/g, '<br>')}</p>`)
      .join('');
  }

  let working = input.replace(/<!--[\s\S]*?-->/g, '').replace(/<!DOCTYPE[^>]*>/gi, '');
  for (const dangerous of EMAIL_STRIP_WITH_CONTENT_TAGS) {
    const blockRe = new RegExp(`<${dangerous}\\b[^>]*>[\\s\\S]*?<\\/${dangerous}>`, 'gi');
    const singleRe = new RegExp(`<${dangerous}\\b[^>]*\\/?>`, 'gi');
    working = working.replace(blockRe, '').replace(singleRe, '');
  }

  const stack: string[] = [];
  let out = '';
  let lastIdx = 0;
  const tagRegex = /<\/?([a-zA-Z0-9:-]+)(\s[^>]*)?\/?>/g;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(working)) !== null) {
    if (match.index > lastIdx) {
      out += escapeHtmlText(decodeBasicEntities(working.slice(lastIdx, match.index)));
    }
    lastIdx = tagRegex.lastIndex;

    const fullTag = match[0];
    const isClosing = fullTag.startsWith('</');
    const isSelfClosing = fullTag.endsWith('/>');
    const tagName = match[1].toLowerCase();
    const attrRaw = match[2] || '';

    if (!EMAIL_ALLOWED_TAGS.has(tagName)) {
      continue;
    }

    if (EMAIL_VOID_TAGS.has(tagName)) {
      if (isClosing) continue;
      if (tagName === 'img') {
        const rawSrc = readAttrValue(attrRaw, 'src');
        const safeSrc = rawSrc ? sanitizeImageSrc(decodeBasicEntities(rawSrc)) : null;
        if (!safeSrc) continue;
        const alt = decodeBasicEntities(readAttrValue(attrRaw, 'alt') || '');
        const width = readAttrValue(attrRaw, 'width');
        const height = readAttrValue(attrRaw, 'height');
        const safeStyle = sanitizeSafeEmailStyle(decodeBasicEntities(readAttrValue(attrRaw, 'style') || ''));

        let attrs = ` src="${escapeHtmlText(safeSrc)}" alt="${escapeHtmlText(alt)}"`;
        const safeW = width ? sanitizeSafeDimension(width) : null;
        const safeH = height ? sanitizeSafeDimension(height) : null;
        if (safeW) attrs += ` width="${safeW}"`;
        if (safeH) attrs += ` height="${safeH}"`;
        if (safeStyle) attrs += ` style="${escapeHtmlText(safeStyle)}"`;
        out += `<img${attrs} />`;
        continue;
      }

      const safeVoidStyle = sanitizeSafeEmailStyle(decodeBasicEntities(readAttrValue(attrRaw, 'style') || ''));
      out += safeVoidStyle ? `<${tagName} style="${escapeHtmlText(safeVoidStyle)}" />` : `<${tagName} />`;
      continue;
    }

    if (isClosing) {
      const stackIdx = stack.lastIndexOf(tagName);
      if (stackIdx !== -1) {
        for (let i = stack.length - 1; i >= stackIdx; i -= 1) {
          out += `</${stack.pop()}>`;
        }
      }
      continue;
    }

    let attrOut = '';
    if (attrRaw) {
      if (tagName === 'a') {
        const rawHref = readAttrValue(attrRaw, 'href');
        const safeHref = rawHref ? sanitizeHref(decodeBasicEntities(rawHref)) : null;
        if (safeHref) {
          const isExternal = safeHref.startsWith('http://') || safeHref.startsWith('https://');
          attrOut += isExternal
            ? ` href="${escapeHtmlText(safeHref)}" target="_blank" rel="noopener noreferrer"`
            : ` href="${escapeHtmlText(safeHref)}"`;
        }
      }

      if (tagName === 'table' || tagName === 'thead' || tagName === 'tbody' || tagName === 'tfoot' || tagName === 'tr' || tagName === 'th' || tagName === 'td') {
        for (const dimAttr of ['width', 'height', 'cellpadding', 'cellspacing', 'border'] as const) {
          const val = readAttrValue(attrRaw, dimAttr);
          const safeDim = val ? sanitizeSafeDimension(val) : null;
          if (safeDim) attrOut += ` ${dimAttr}="${safeDim}"`;
        }
        const alignVal = readAttrValue(attrRaw, 'align')?.trim().toLowerCase();
        if (alignVal && /^(left|center|right|justify)$/.test(alignVal)) {
          attrOut += ` align="${alignVal}"`;
        }
        const valignVal = readAttrValue(attrRaw, 'valign')?.trim().toLowerCase();
        if (valignVal && /^(top|middle|bottom|baseline)$/.test(valignVal)) {
          attrOut += ` valign="${valignVal}"`;
        }
        const bgcolorVal = readAttrValue(attrRaw, 'bgcolor')?.trim();
        if (bgcolorVal && /^#[0-9a-fA-F]{3,8}$/.test(bgcolorVal)) {
          attrOut += ` bgcolor="${bgcolorVal}"`;
        }
        for (const spanAttr of ['colspan', 'rowspan'] as const) {
          const spanVal = readAttrValue(attrRaw, spanAttr)?.trim();
          if (spanVal && /^\d{1,2}$/.test(spanVal)) {
            attrOut += ` ${spanAttr}="${spanVal}"`;
          }
        }
        if (tagName === 'table') {
          const roleVal = readAttrValue(attrRaw, 'role')?.trim().toLowerCase();
          if (roleVal === 'presentation') attrOut += ' role="presentation"';
        }
      }

      const rawStyle = readAttrValue(attrRaw, 'style');
      if (rawStyle) {
        const safeStyle = sanitizeSafeEmailStyle(decodeBasicEntities(rawStyle));
        if (safeStyle) {
          attrOut += ` style="${escapeHtmlText(safeStyle)}"`;
        }
      }

      const rawId = readAttrValue(attrRaw, 'id')?.trim();
      if (rawId && /^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(rawId)) {
        attrOut += ` id="${rawId}"`;
      }
    }

    out += `<${tagName}${attrOut}>`;
    if (!isSelfClosing) {
      stack.push(tagName);
    } else {
      out += `</${tagName}>`;
    }
  }

  if (lastIdx < working.length) {
    out += escapeHtmlText(decodeBasicEntities(working.slice(lastIdx)));
  }

  while (stack.length > 0) {
    out += `</${stack.pop()}>`;
  }

  return out.trim();
}

export function sanitizeDocumentHtml(raw: string): string {
  return sanitizeEmailHtml(raw);
}

