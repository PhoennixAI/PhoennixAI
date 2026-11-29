import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { newsCampaignSchema, parseJsonBody } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { sanitizeEmailHtml, stripHtmlToText } from '@/lib/sanitize-html';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const parsed = await parseJsonBody(request, newsCampaignSchema);
  if (parsed.error) return parsed.error;

  const existing = await prisma.newsCampaign.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'Campaign not found.' }, { status: 404 });
  }
  if (existing.status === 'SENT') {
    return NextResponse.json(
      { error: 'Sent campaigns cannot be edited. Create a new campaign instead.' },
      { status: 400 }
    );
  }

  const sanitizedBody = sanitizeEmailHtml(parsed.data.bodyText);
  if (stripHtmlToText(sanitizedBody).length < 5 && !/<img\b/i.test(sanitizedBody)) {
    return NextResponse.json(
      { error: 'Campaign message body must contain at least 5 characters or an image.' },
      { status: 400 }
    );
  }

  const updated = await prisma.newsCampaign.update({
    where: { id },
    data: {
      subject: parsed.data.subject,
      previewText: parsed.data.previewText || null,
      bodyText: sanitizedBody,
      ctaLabel: parsed.data.ctaLabel || null,
      ctaUrl: parsed.data.ctaUrl || null,
    },
  });

  return NextResponse.json({ campaign: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.newsCampaign.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'Campaign not found.' }, { status: 404 });
  }

  await prisma.newsCampaign.update({
    where: { id },
    data: {
      deletedAt: new Date(),
      deletedBy: auth.admin.email,
    },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'NEWS_CAMPAIGN_SOFT_DELETED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Soft-deleted campaign "${existing.subject}"`,
  });

  return NextResponse.json({ ok: true });
}

