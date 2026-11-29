import { escapeHtmlText, sanitizeEmailHtml } from '@/lib/sanitize-html';

export interface CampaignEmailParams {
  subject: string;
  previewText?: string | null;
  bodyText: string;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  footerEmail?: string;
  footerAddress?: string;
}

const DEFAULT_TAG_STYLES: Record<string, string> = {
  p: 'margin:0 0 16px 0;font-size:16px;line-height:1.7;color:#3d4447;',
  h1: 'margin:0 0 14px 0;font-family:sans-serif;font-size:22px;line-height:1.25;color:#1e2224;',
  h2: 'margin:18px 0 12px 0;font-family:sans-serif;font-size:20px;line-height:1.3;color:#1e2224;',
  h3: 'margin:16px 0 10px 0;font-family:sans-serif;font-size:18px;line-height:1.35;color:#1e2224;',
  h4: 'margin:14px 0 8px 0;font-family:sans-serif;font-size:16px;line-height:1.4;color:#1e2224;',
  ul: 'margin:0 0 16px 0;padding-left:22px;color:#3d4447;font-size:16px;line-height:1.65;',
  ol: 'margin:0 0 16px 0;padding-left:22px;color:#3d4447;font-size:16px;line-height:1.65;',
  li: 'margin:0 0 6px 0;',
  blockquote:
    'margin:0 0 16px 0;padding:10px 16px;border-left:3px solid #aba944;background-color:#f8f8f5;color:#3d4447;font-style:italic;',
  a: 'color:#556970;text-decoration:underline;',
  hr: 'border:0;border-top:1px solid #ecece6;margin:20px 0;',
  img: 'max-width:100%;height:auto;border:0;',
  code: 'font-family:monospace;font-size:14px;background-color:#f8f8f5;padding:2px 5px;border-radius:3px;',
};

function applyEmailDefaultTagStyles(sanitizedHtml: string): string {
  return sanitizedHtml.replace(/<(p|h[1-4]|ul|ol|li|blockquote|a|hr|img|code)\b([^>]*)>/gi, (full, rawTag, attrs) => {
    const tag = String(rawTag).toLowerCase();
    if (/\bstyle\s*=/i.test(attrs)) {
      return full;
    }
    const defaultStyle = DEFAULT_TAG_STYLES[tag];
    if (!defaultStyle) return full;
    const isSelfClosing = full.endsWith('/>');
    const cleanAttrs = String(attrs).replace(/\s*\/\s*$/, '');
    return isSelfClosing
      ? `<${tag}${cleanAttrs} style="${defaultStyle}" />`
      : `<${tag}${cleanAttrs} style="${defaultStyle}">`;
  });
}

/** Renders a branded flat-aesthetic HTML newsletter dispatch email shared between live previews and Resend delivery. */
export function buildCampaignEmailHtml(params: CampaignEmailParams): string {
  const safeSubject = escapeHtmlText(params.subject);
  const safePreview = params.previewText ? escapeHtmlText(params.previewText) : '';
  const sanitizedBody = sanitizeEmailHtml(params.bodyText);
  const renderedBodyHtml = sanitizedBody
    ? applyEmailDefaultTagStyles(sanitizedBody)
    : '<p style="margin:0;font-size:15px;color:#828b8f;font-style:italic;">Compose your campaign message or paste HTML to preview rendered email layout.</p>';

  const hasCta = Boolean(params.ctaLabel?.trim() && params.ctaUrl?.trim());
  const ctaHtml = hasCta
    ? `<div style="margin-top:24px;"><a href="${escapeHtmlText(
        params.ctaUrl!.trim()
      )}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 26px;background-color:#556970;color:#ffffff;text-decoration:none;font-family:monospace;font-size:13px;letter-spacing:1.1px;text-transform:uppercase;">${escapeHtmlText(
        params.ctaLabel!.trim()
      )}</a></div>`
    : '';

  const safeFooterEmail = escapeHtmlText(params.footerEmail || 'info@phoennixai.com');
  const safeFooterAddr = escapeHtmlText(
    params.footerAddress || '58 Peregrine Road, Ilford, England, IG6 3SZ'
  );

  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>${safeSubject}</title>
      </head>
      <body style="margin:0;padding:32px 16px;background-color:#f8f8f5;font-family:Georgia,serif;color:#1e2224;">
        ${
          safePreview
            ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${safePreview}</div>`
            : ''
        }
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#ffffff;border:1px solid #d6d5c8;">
          <tr>
            <td style="padding:32px 32px 22px 32px;border-bottom:1px solid #ecece6;">
              <div style="display:inline-block;padding:4px 10px;background-color:#f8f8f5;border:1px solid #d6d5c8;font-family:monospace;font-size:11px;letter-spacing:1.2px;color:#556970;">
                ● PHOENNIXAI DISPATCH
              </div>
              <h1 style="margin:18px 0 0 0;font-family:sans-serif;font-size:26px;line-height:1.15;letter-spacing:0.8px;color:#1e2224;text-transform:uppercase;">
                ${safeSubject}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;font-size:16px;line-height:1.7;color:#3d4447;">
              ${renderedBodyHtml}
              ${ctaHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background-color:#f8f8f5;border-top:1px solid #ecece6;font-family:monospace;font-size:11px;line-height:1.6;color:#5e666a;">
              <div>Sent to PhoennixAI newsletter subscribers · Contact: ${safeFooterEmail}</div>
              <div>${safeFooterAddr}</div>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

