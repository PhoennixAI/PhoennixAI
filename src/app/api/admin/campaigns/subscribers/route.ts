import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { addSubscriberSchema, parseJsonBody } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { appendSubscriberToGoogleSheet } from '@/lib/google-sheets';

export async function POST(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  if (auth.error) return auth.error;

  const parsed = await parseJsonBody(request, addSubscriberSchema);
  if (parsed.error) return parsed.error;

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.inboundSubmission.findFirst({
    where: { type: 'NEWSLETTER', email },
  });

  if (existing) {
    if (existing.deletedAt !== null || existing.status === 'ARCHIVED') {
      const googleSheetsSync = await appendSubscriberToGoogleSheet({
        referenceCode: existing.referenceCode,
        email,
        sourcePage: existing.sourcePage || '/admin/campaigns',
        category: 'Newsletter Subscriber (Reactivated)',
      });
      const restored = await prisma.inboundSubmission.update({
        where: { id: existing.id },
        data: {
          deletedAt: null,
          deletedBy: null,
          status: 'NEW',
          payloadJson: JSON.stringify({
            email,
            reactivatedBy: auth.admin.email,
            googleSheetsSync,
          }),
        },
      });
      return NextResponse.json({ subscriber: restored });
    }
    return NextResponse.json(
      { error: 'This email is already an active newsletter subscriber.' },
      { status: 409 }
    );
  }

  const ref = `NWS-${new Date().getFullYear()}-${crypto
    .randomBytes(4)
    .toString('hex')
    .toUpperCase()}`;

  const googleSheetsSync = await appendSubscriberToGoogleSheet({
    referenceCode: ref,
    email,
    sourcePage: '/admin/campaigns',
    category: 'Newsletter Subscriber (Admin)',
  });

  const created = await prisma.inboundSubmission.create({
    data: {
      referenceCode: ref,
      type: 'NEWSLETTER',
      status: 'NEW',
      email,
      sourcePage: '/admin/campaigns',
      summary: `Admin-added subscriber (${email})`,
      payloadJson: JSON.stringify({ email, addedBy: auth.admin.email, googleSheetsSync }),
      reviewedBy: auth.admin.email,
    },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'NEWSLETTER_SUBSCRIBER_ADDED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Added newsletter subscriber ${email}`,
  });

  return NextResponse.json({ subscriber: created }, { status: 201 });
}

