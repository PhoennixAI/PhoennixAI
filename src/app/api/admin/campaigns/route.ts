import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { newsCampaignSchema, parseJsonBody } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { sanitizeEmailHtml, stripHtmlToText } from '@/lib/sanitize-html';
import { DEFAULT_SITE_SETTINGS } from '@/lib/site-settings';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const [campaigns, subscriberRows, siteSettings] = await Promise.all([
    prisma.newsCampaign.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.inboundSubmission.findMany({
      where: {
        type: 'NEWSLETTER',
        deletedAt: null,
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        referenceCode: true,
        email: true,
        status: true,
        sourcePage: true,
        createdAt: true,
      },
    }),
    prisma.siteSettings.findUnique({ where: { id: 'default' } }),
  ]);

  const resolvedSettings = siteSettings ?? DEFAULT_SITE_SETTINGS;

  const activeEmails = new Set(
    subscriberRows
      .filter((s) => s.status !== 'ARCHIVED' && s.email)
      .map((s) => s.email!.trim().toLowerCase())
  );

  return NextResponse.json({
    campaigns,
    subscribers: subscriberRows,
    activeSubscriberCount: activeEmails.size,
    deliveryMode: process.env.RESEND_API_KEY?.trim() ? 'resend' : 'console_fallback',
    footerEmail: resolvedSettings.contactEmail,
    footerAddress: resolvedSettings.registeredAddress,
  });
}

export async function POST(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  const parsed = await parseJsonBody(request, newsCampaignSchema);
  if (parsed.error) return parsed.error;

  const data = parsed.data;
  const sanitizedBody = sanitizeEmailHtml(data.bodyText);
  if (stripHtmlToText(sanitizedBody).length < 5 && !/<img\b/i.test(sanitizedBody)) {
    return NextResponse.json(
      { error: 'Campaign message body must contain at least 5 characters or an image.' },
      { status: 400 }
    );
  }

  const created = await prisma.newsCampaign.create({
    data: {
      subject: data.subject,
      previewText: data.previewText || null,
      bodyText: sanitizedBody,
      ctaLabel: data.ctaLabel || null,
      ctaUrl: data.ctaUrl || null,
      createdBy: auth.admin.email,
    },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'NEWS_CAMPAIGN_CREATED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Created campaign draft "${created.subject}"`,
  });

  return NextResponse.json({ campaign: created }, { status: 201 });
}

