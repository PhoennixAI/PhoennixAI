import { NextResponse } from 'next/server';
import { CampaignStatus } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { sendNewsletterCampaign } from '@/lib/email';
import { DEFAULT_SITE_SETTINGS } from '@/lib/site-settings';
import { parseJsonBody } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

const sendSchema = z.object({
  testOnly: z.boolean().optional().default(false),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const parsed = await parseJsonBody(request, sendSchema);
  if (parsed.error) return parsed.error;

  const campaign = await prisma.newsCampaign.findUnique({ where: { id } });
  if (!campaign || campaign.deletedAt !== null) {
    return NextResponse.json({ error: 'Campaign not found.' }, { status: 404 });
  }

  const siteSettings =
    (await prisma.siteSettings.findUnique({ where: { id: 'default' } })) ??
    DEFAULT_SITE_SETTINGS;

  if (parsed.data.testOnly) {
    const result = await sendNewsletterCampaign({
      recipients: [auth.admin.email],
      subject: `[TEST] ${campaign.subject}`,
      previewText: campaign.previewText,
      bodyText: campaign.bodyText,
      ctaLabel: campaign.ctaLabel,
      ctaUrl: campaign.ctaUrl,
      footerEmail: siteSettings.contactEmail,
      footerAddress: siteSettings.registeredAddress,
    });

    await logSecurityAudit({
      adminUserId: auth.admin.id,
      action: 'NEWS_CAMPAIGN_TEST_SENT',
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      details: `Sent test preview of "${campaign.subject}" to ${auth.admin.email} (${result.mode})`,
    });

    return NextResponse.json({
      ok: true,
      testOnly: true,
      recipient: auth.admin.email,
      mode: result.mode,
    });
  }

  if (campaign.status === CampaignStatus.SENT) {
    return NextResponse.json(
      { error: 'This campaign has already been broadcast to subscribers.' },
      { status: 400 }
    );
  }

  const subscriberRows = await prisma.inboundSubmission.findMany({
    where: {
      type: 'NEWSLETTER',
      deletedAt: null,
      status: { not: 'ARCHIVED' },
      email: { not: null },
    },
    select: { email: true },
  });

  const recipients = Array.from(
    new Set(subscriberRows.map((s) => s.email!.trim().toLowerCase()).filter(Boolean))
  );

  if (recipients.length === 0) {
    return NextResponse.json(
      { error: 'No active newsletter subscribers found to send this campaign.' },
      { status: 400 }
    );
  }

  const result = await sendNewsletterCampaign({
    recipients,
    subject: campaign.subject,
    previewText: campaign.previewText,
    bodyText: campaign.bodyText,
    ctaLabel: campaign.ctaLabel,
    ctaUrl: campaign.ctaUrl,
    footerEmail: siteSettings.contactEmail,
    footerAddress: siteSettings.registeredAddress,
  });

  const nextStatus: CampaignStatus =
    result.failedCount > 0 ? CampaignStatus.PARTIAL_FAILED : CampaignStatus.SENT;

  const updated = await prisma.newsCampaign.update({
    where: { id },
    data: {
      status: nextStatus,
      recipientCount: recipients.length,
      sentCount: result.sentCount,
      failedCount: result.failedCount,
      sentBy: auth.admin.email,
      sentAt: new Date(),
    },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'NEWS_CAMPAIGN_SENT',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Broadcast "${updated.subject}" to ${recipients.length} subscriber(s) (${result.sentCount} sent, ${result.failedCount} failed via ${result.mode})`,
  });

  return NextResponse.json({
    ok: true,
    campaign: updated,
    mode: result.mode,
  });
}

