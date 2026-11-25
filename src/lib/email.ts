import { Resend } from 'resend';
import { buildCampaignEmailHtml } from '@/lib/campaign-template';
import { escapeHtmlText } from '@/lib/sanitize-html';

export { buildCampaignEmailHtml };

function buildSecurityEmailHtml(params: {
  fullName: string;
  resetUrl: string;
  isInvite?: boolean;
}): string {
  const badge = params.isInvite ? 'ADMINISTRATOR INVITATION' : 'PASSWORD RECOVERY';
  const heading = params.isInvite
    ? 'INITIALIZE YOUR CMS ACCESS'
    : 'RESET YOUR ADMIN PASSPHRASE';
  const bodyCopy = params.isInvite
    ? `Hello ${params.fullName}, you have been invited as an administrator on the PhoennixAI Control Plane. Use the secure one-time link below to configure your password (valid for 24 hours).`
    : `Hello ${params.fullName}, a password reset was requested for your PhoennixAI CMS account. Click the secure link below to choose a new passphrase (expires in 30 minutes).`;
  const ctaLabel = params.isInvite ? 'ACTIVATE ACCOUNT' : 'RESET PASSWORD';

  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>${heading}</title>
      </head>
      <body style="margin:0;padding:32px 16px;background-color:#f8f8f5;font-family:Georgia,serif;color:#1e2224;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#ffffff;border:1px solid #d6d5c8;">
          <tr>
            <td style="padding:32px 32px 24px 32px;border-bottom:1px solid #ecece6;">
              <div style="display:inline-block;padding:4px 10px;background-color:#f8f8f5;border:1px solid #d6d5c8;font-family:monospace;font-size:11px;letter-spacing:1.2px;color:#556970;">
                ● ${badge}
              </div>
              <h1 style="margin:18px 0 0 0;font-family:sans-serif;font-size:24px;letter-spacing:1px;color:#1e2224;text-transform:uppercase;">
                ${heading}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <p style="margin:0 0 22px 0;font-size:16px;line-height:1.65;color:#3d4447;">
                ${bodyCopy}
              </p>
              <a href="${params.resetUrl}" style="display:inline-block;padding:13px 26px;background-color:#556970;color:#ffffff;text-decoration:none;font-family:monospace;font-size:13px;letter-spacing:1.1px;">
                ${ctaLabel}
              </a>
              <p style="margin:24px 0 8px 0;font-family:monospace;font-size:12px;color:#5e666a;">
                Or copy and paste this direct URL into your browser:
              </p>
              <p style="margin:0;padding:10px 12px;background-color:#f8f8f5;border:1px solid #e4e4dc;font-family:monospace;font-size:11px;word-break:break-all;color:#3d4447;">
                ${params.resetUrl}
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background-color:#f8f8f5;border-top:1px solid #ecece6;font-family:monospace;font-size:11px;color:#5e666a;">
              If you did not trigger this security action, you may safely ignore this email. No account changes occur unless the link is consumed.
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

/** Dispatches password reset or admin invite email via Resend with console fallback when API key is unset. */
export async function sendPasswordResetEmail(params: {
  to: string;
  fullName: string;
  resetUrl: string;
  isInvite?: boolean;
}): Promise<{ dispatched: boolean; mode: 'resend' | 'console_fallback' }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || 'PhoennixAI Security <onboarding@resend.dev>';
  const subject = params.isInvite
    ? 'PhoennixAI CMS — Administrator Invitation'
    : 'PhoennixAI CMS — Security Password Reset';

  if (!apiKey) {
    console.warn('\n============================================================');
    console.warn(`[RESEND DEV FALLBACK] ${subject}`);
    console.warn(`Recipient : ${params.to} (${params.fullName})`);
    console.warn(`Action URL: ${params.resetUrl}`);
    console.warn('Set RESEND_API_KEY in .env to deliver live emails via Resend.');
    console.warn('============================================================\n');
    return { dispatched: true, mode: 'console_fallback' };
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: fromEmail,
    to: params.to,
    subject,
    html: buildSecurityEmailHtml(params),
  });

  if (error) {
    console.error('[resend] Dispatch error:', error);
    throw new Error(`Email delivery failed: ${error.message}`);
  }

  return { dispatched: true, mode: 'resend' };
}

/** Sends a newsletter campaign to subscriber recipients in batches of 50 via Resend (with dev console fallback). */
export async function sendNewsletterCampaign(params: {
  recipients: string[];
  subject: string;
  previewText?: string | null;
  bodyText: string;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  footerEmail?: string;
  footerAddress?: string;
}): Promise<{ mode: 'resend' | 'console_fallback'; sentCount: number; failedCount: number }> {
  const uniqueRecipients = Array.from(
    new Set(params.recipients.map((e) => e.trim().toLowerCase()).filter(Boolean))
  );
  if (uniqueRecipients.length === 0) {
    return { mode: 'console_fallback', sentCount: 0, failedCount: 0 };
  }

  const html = buildCampaignEmailHtml(params);
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || 'PhoennixAI Dispatch <onboarding@resend.dev>';

  if (!apiKey) {
    console.warn('\n============================================================');
    console.warn(`[RESEND CAMPAIGN DEV FALLBACK] ${params.subject}`);
    console.warn(`Recipients (${uniqueRecipients.length}): ${uniqueRecipients.slice(0, 10).join(', ')}${uniqueRecipients.length > 10 ? ' ...' : ''}`);
    console.warn(`Preview: ${params.previewText || '(none)'}`);
    console.warn('Set RESEND_API_KEY in .env to deliver live campaign emails via Resend.');
    console.warn('============================================================\n');
    return {
      mode: 'console_fallback',
      sentCount: uniqueRecipients.length,
      failedCount: 0,
    };
  }

  const resend = new Resend(apiKey);
  let sentCount = 0;
  let failedCount = 0;
  const CHUNK_SIZE = 50;

  for (let i = 0; i < uniqueRecipients.length; i += CHUNK_SIZE) {
    const chunk = uniqueRecipients.slice(i, i + CHUNK_SIZE);
    const messages = chunk.map((to) => ({
      from: fromEmail,
      to,
      subject: params.subject,
      html,
    }));

    const { error } = await resend.batch.send(messages);
    if (error) {
      console.error('[resend-campaign] Batch error:', error);
      failedCount += chunk.length;
    } else {
      sentCount += chunk.length;
    }
  }

  return { mode: 'resend', sentCount, failedCount };
}

/** Sends About Us contact enquiry notification to the configured business contact email. */
export async function sendAboutContactNotificationEmail(params: {
  to: string;
  fullName: string;
  senderEmail: string;
  enquiryType: string;
  message: string;
  referenceCode: string;
  sourcePage: string;
}): Promise<{ dispatched: boolean; mode: 'resend' | 'console_fallback' | 'error'; error?: string }> {
  const safeName = escapeHtmlText(params.fullName);
  const safeSenderEmail = escapeHtmlText(params.senderEmail);
  const safeEnquiryType = escapeHtmlText(params.enquiryType);
  const safeMessage = escapeHtmlText(params.message).replace(/\n/g, '<br />');
  const safeRef = escapeHtmlText(params.referenceCode);
  const safeSource = escapeHtmlText(params.sourcePage);

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || 'PhoennixAI Triage <onboarding@resend.dev>';
  const subject = `[${params.referenceCode}] New ${params.enquiryType} Enquiry from ${params.fullName}`;

  if (!apiKey) {
    console.warn('\n============================================================');
    console.warn(`[RESEND CONTACT FALLBACK] ${subject}`);
    console.warn(`To      : ${params.to}`);
    console.warn(`From    : ${params.fullName} <${params.senderEmail}>`);
    console.warn(`Type    : ${params.enquiryType}`);
    console.warn(`Message : ${params.message.slice(0, 300)}`);
    console.warn('============================================================\n');
    return { dispatched: true, mode: 'console_fallback' };
  }

  const html = `
    <!DOCTYPE html>
    <html lang="en">
      <head><meta charset="utf-8" /><title>${escapeHtmlText(subject)}</title></head>
      <body style="margin:0;padding:32px 16px;background-color:#f8f8f5;font-family:Georgia,serif;color:#1e2224;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#ffffff;border:1px solid #d6d5c8;">
          <tr>
            <td style="padding:28px 32px 20px 32px;border-bottom:1px solid #ecece6;">
              <div style="display:inline-block;padding:4px 10px;background-color:#f8f8f5;border:1px solid #d6d5c8;font-family:monospace;font-size:11px;letter-spacing:1.2px;color:#556970;">
                ● ABOUT PAGE ENQUIRY &bull; ${safeRef}
              </div>
              <h1 style="margin:16px 0 0 0;font-family:sans-serif;font-size:22px;letter-spacing:0.8px;color:#1e2224;text-transform:uppercase;">
                ${safeEnquiryType}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="margin-bottom:18px;background-color:#f8f8f5;border:1px solid #ecece6;font-size:14px;">
                <tr><td style="font-family:monospace;color:#5e666a;width:130px;">NAME</td><td><strong>${safeName}</strong></td></tr>
                <tr><td style="font-family:monospace;color:#5e666a;">EMAIL</td><td><a href="mailto:${safeSenderEmail}" style="color:#556970;">${safeSenderEmail}</a></td></tr>
                <tr><td style="font-family:monospace;color:#5e666a;">SOURCE</td><td>${safeSource}</td></tr>
              </table>
              <div style="font-family:monospace;font-size:11px;letter-spacing:1px;color:#5e666a;margin-bottom:8px;">MESSAGE</div>
              <div style="padding:16px;border-left:3px solid #aba944;background-color:#fcfcfb;font-size:15px;line-height:1.65;color:#1e2224;">
                ${safeMessage}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 32px;background-color:#f8f8f5;border-top:1px solid #ecece6;font-family:monospace;font-size:11px;color:#5e666a;">
              Logged in PhoennixAI CMS Triage &amp; synced to System Google Sheet. Reply directly to respond to ${safeSenderEmail}.
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: params.to,
      replyTo: params.senderEmail,
      subject,
      html,
    });
    if (error) {
      console.error('[resend-contact] Error:', error.message);
      return { dispatched: false, mode: 'error', error: error.message };
    }
    return { dispatched: true, mode: 'resend' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown Resend failure';
    console.error('[resend-contact] Exception:', msg);
    return { dispatched: false, mode: 'error', error: msg };
  }
}

/** Sends internal CMS notification alerts to subscribed admin team members via Resend (non-blocking). */
export async function sendAdminAlertEmail(params: {
  recipients: string[];
  subject: string;
  badge: string;
  heading: string;
  summaryLines: { label: string; value: string }[];
  actionUrl: string;
  actionLabel: string;
}): Promise<void> {
  const uniqueRecipients = Array.from(
    new Set(params.recipients.map((e) => e.trim().toLowerCase()).filter(Boolean))
  );
  if (uniqueRecipients.length === 0) return;

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || 'PhoennixAI Alerts <onboarding@resend.dev>';

  if (!apiKey) {
    console.warn('\n============================================================');
    console.warn(`[RESEND ADMIN ALERT FALLBACK] ${params.subject}`);
    console.warn(`Recipients : ${uniqueRecipients.join(', ')}`);
    for (const line of params.summaryLines) {
      console.warn(`  ${line.label}: ${line.value}`);
    }
    console.warn('============================================================\n');
    return;
  }

  const rowsHtml = params.summaryLines
    .map(
      (line) =>
        `<tr><td style="font-family:monospace;font-size:12px;color:#5e666a;padding:6px 8px;width:140px;vertical-align:top;">${escapeHtmlText(
          line.label
        )}</td><td style="font-size:14px;color:#1e2224;padding:6px 8px;">${escapeHtmlText(
          line.value
        )}</td></tr>`
    )
    .join('');

  const html = `
    <!DOCTYPE html>
    <html lang="en">
      <head><meta charset="utf-8" /><title>${escapeHtmlText(params.subject)}</title></head>
      <body style="margin:0;padding:32px 16px;background-color:#f8f8f5;font-family:Georgia,serif;color:#1e2224;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;margin:0 auto;background-color:#ffffff;border:1px solid #d6d5c8;">
          <tr>
            <td style="padding:28px 32px 20px 32px;border-bottom:1px solid #ecece6;">
              <div style="display:inline-block;padding:4px 10px;background-color:#f8f8f5;border:1px solid #d6d5c8;font-family:monospace;font-size:11px;letter-spacing:1.2px;color:#556970;">
                ● ${escapeHtmlText(params.badge)}
              </div>
              <h1 style="margin:16px 0 0 0;font-family:sans-serif;font-size:22px;letter-spacing:0.8px;color:#1e2224;text-transform:uppercase;">
                ${escapeHtmlText(params.heading)}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8f8f5;border:1px solid #ecece6;margin-bottom:20px;">
                ${rowsHtml}
              </table>
              <a href="${escapeHtmlText(params.actionUrl)}" style="display:inline-block;padding:12px 22px;background-color:#556970;color:#ffffff;text-decoration:none;font-family:monospace;font-size:12px;letter-spacing:1px;text-transform:uppercase;">
                ${escapeHtmlText(params.actionLabel)}
              </a>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;

  try {
    const resend = new Resend(apiKey);
    const messages = uniqueRecipients.slice(0, 50).map((to) => ({
      from: fromEmail,
      to,
      subject: params.subject,
      html,
    }));
    await resend.batch.send(messages);
  } catch (err) {
    console.error('[admin-alert] Failed to dispatch alert emails:', err);
  }
}

