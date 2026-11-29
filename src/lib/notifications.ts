import { prisma } from '@/lib/prisma';
import { sendAdminAlertEmail } from '@/lib/email';

function getAppUrl(): string {
  return (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
}

/** Notifies administrators who opted into `notifyNewLead` when a public visitor submits a form. */
export async function notifyAdminsOfNewLead(params: {
  submissionType: string;
  referenceCode: string;
  title: string;
  summary: string;
  sourcePage: string;
  excludeEmails?: string[];
}): Promise<void> {
  try {
    const excluded = new Set(
      (params.excludeEmails || []).map((e) => e.trim().toLowerCase()).filter(Boolean)
    );
    const recipients = await prisma.adminUser.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        notifyNewLead: true,
      },
      select: { email: true },
    });

    const targetEmails = recipients
      .map((u) => u.email.toLowerCase())
      .filter((e) => !excluded.has(e));

    if (targetEmails.length === 0) return;

    await sendAdminAlertEmail({
      recipients: targetEmails,
      subject: `[PhoennixAI Lead] ${params.submissionType} (${params.referenceCode})`,
      badge: `NEW ${params.submissionType} LEAD`,
      heading: params.title,
      summaryLines: [
        { label: 'REFERENCE', value: params.referenceCode },
        { label: 'TYPE', value: params.submissionType },
        { label: 'SOURCE PAGE', value: params.sourcePage },
        { label: 'SUMMARY', value: params.summary },
      ],
      actionUrl: `${getAppUrl()}/admin/dashboard`,
      actionLabel: 'Open Inbound Triage',
    });
  } catch (err) {
    console.error('[notifications] notifyAdminsOfNewLead failed:', err);
  }
}

/** Notifies administrators who opted into `notifyContentPublished` when content goes live. */
export async function notifyAdminsOfPublishedContent(params: {
  actorId: string;
  actorName: string;
  contentType: string;
  title: string;
  publicPath: string;
}): Promise<void> {
  try {
    const recipients = await prisma.adminUser.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        notifyContentPublished: true,
        id: { not: params.actorId },
      },
      select: { email: true },
    });

    const targetEmails = recipients.map((u) => u.email);
    if (targetEmails.length === 0) return;

    const appUrl = getAppUrl();
    await sendAdminAlertEmail({
      recipients: targetEmails,
      subject: `[PhoennixAI CMS] ${params.contentType} Published: ${params.title}`,
      badge: 'CONTENT PUBLISHED',
      heading: params.title,
      summaryLines: [
        { label: 'SECTION', value: params.contentType },
        { label: 'PUBLISHED BY', value: params.actorName },
        { label: 'PUBLIC URL', value: `${appUrl}${params.publicPath}` },
      ],
      actionUrl: `${appUrl}${params.publicPath}`,
      actionLabel: 'View Published Page',
    });
  } catch (err) {
    console.error('[notifications] notifyAdminsOfPublishedContent failed:', err);
  }
}

