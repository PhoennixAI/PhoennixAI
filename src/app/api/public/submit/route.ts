import crypto from 'crypto';
import path from 'path';
import { NextResponse } from 'next/server';
import { SubmissionType } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getClientIp } from '@/lib/security';
import { syncBookingToExternalCalendar } from '@/lib/calendar';
import {
  appendContactToGoogleSheet,
  appendSubscriberToGoogleSheet,
} from '@/lib/google-sheets';
import { sendAboutContactNotificationEmail } from '@/lib/email';
import { notifyAdminsOfNewLead } from '@/lib/notifications';
import { DEFAULT_SITE_SETTINGS } from '@/lib/site-settings';
import { putStoredObject } from '@/lib/object-storage';

const PUBLIC_RATE_MAP = new Map<string, number[]>();

function isPublicRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const recent = (PUBLIC_RATE_MAP.get(ip) ?? []).filter((ts) => now - ts < windowMs);
  if (recent.length >= 15) {
    PUBLIC_RATE_MAP.set(ip, recent);
    return true;
  }
  recent.push(now);
  PUBLIC_RATE_MAP.set(ip, recent);
  if (PUBLIC_RATE_MAP.size > 2000) {
    PUBLIC_RATE_MAP.clear();
  }
  return false;
}

const PREFIX_MAP: Record<SubmissionType, string> = {
  PARTNERSHIP: 'PAR',
  CAREER: 'CAR',
  WHITE_LABEL: 'WLT',
  BOOKING: 'BKG',
  CONNECT: 'CON',
  CONTACT: 'MSG',
  NEWSLETTER: 'NWS',
};

function makeReferenceCode(type: SubmissionType): string {
  const year = new Date().getFullYear();
  const hex = crypto.randomBytes(2).toString('hex').toUpperCase();
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${PREFIX_MAP[type]}-${year}-${hex}${rand}`;
}

const partnershipPayload = z.object({
  type: z.literal('PARTNERSHIP'),
  sourcePage: z.string().default('/partners'),
  orgName: z.string().trim().min(1, 'Organisation name is required.').max(150),
  partnershipType: z.string().trim().min(1).max(100),
  companySize: z.string().trim().min(1, 'Company size is required.').max(60),
  primaryGoal: z.string().trim().min(1, 'Primary goal is required.').max(3000),
  existingClients: z.string().trim().min(1, 'Existing client base is required.').max(300),
  hearSource: z.string().trim().min(1, 'Referral source is required.').max(120),
});

const connectPayload = z.object({
  type: z.literal('CONNECT'),
  sourcePage: z.string().default('/'),
  topic: z.string().trim().max(120).optional(),
  name: z.string().trim().min(1, 'Name is required.').max(150),
  email: z.string().trim().email('Valid work email is required.'),
  message: z.string().trim().min(1, 'Message is required.').max(4000),
});

const bookingPayload = z.object({
  type: z.literal('BOOKING'),
  sourcePage: z.string().default('/'),
  fullName: z.string().trim().min(1, 'Your full name is required.').max(150),
  email: z.string().trim().email('A valid work email address is required.').max(191),
  organizationName: z.string().trim().min(1, 'Organization name is required.').max(150),
  dateLabel: z.string().trim().min(1).max(120),
  timeSlot: z.string().trim().min(1).max(40),
  startTimeIso: z.string().trim().max(60).optional(),
  timeZone: z.string().trim().max(80).optional(),
  callType: z.string().trim().max(80).optional(),
  host: z.string().trim().max(80).optional(),
});

const whiteLabelPayload = z.object({
  type: z.literal('WHITE_LABEL'),
  sourcePage: z.string().default('/solutions-hub'),
  templateTitle: z.string().trim().min(1).max(180),
  workEmail: z.string().trim().email('Valid work email is required.'),
  companyName: z.string().trim().min(1, 'Company name is required.').max(150),
  timeline: z.string().trim().min(1, 'Deployment timeline is required.').max(100),
});

const contactPayload = z.object({
  type: z.literal('CONTACT'),
  sourcePage: z.string().default('/about'),
  fullName: z.string().trim().min(1, 'Full name is required.').max(150),
  email: z.string().trim().email('Valid email address is required.'),
  enquiryType: z.string().trim().min(1, 'Enquiry type is required.').max(120),
  message: z.string().trim().min(1, 'Message is required.').max(4000),
});

const newsletterPayload = z.object({
  type: z.literal('NEWSLETTER'),
  sourcePage: z.string().default('/blog'),
  email: z.string().trim().email('Please provide a valid email address.'),
});

const jsonUnionSchema = z.discriminatedUnion('type', [
  partnershipPayload,
  connectPayload,
  bookingPayload,
  whiteLabelPayload,
  contactPayload,
  newsletterPayload,
]);

const careerFormSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required.').max(150),
  email: z.string().trim().email('Valid email address is required.'),
  position: z.string().trim().min(1, 'Position is required.').max(150),
  portfolioUrl: z.string().trim().url('Valid URL is required.').max(400),
  coverNote: z.string().trim().min(1, 'Cover note is required.').max(5000),
  sourcePage: z.string().default('/careers'),
});

const ALLOWED_CV_EXTENSIONS = new Set(['.pdf', '.doc', '.docx']);

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (isPublicRateLimited(ip)) {
    return NextResponse.json(
      { error: 'Too many submissions from this network. Please wait a few minutes.' },
      { status: 429 }
    );
  }

  const contentType = request.headers.get('content-type') || '';

  // 1. Handle Career application multipart FormData with CV upload
  if (contentType.includes('multipart/form-data')) {
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json({ error: 'Invalid form submission.' }, { status: 400 });
    }

    const hp = String(formData.get('_hp') || '');
    if (hp.trim().length > 0) {
      return NextResponse.json({ ok: true, referenceCode: 'CAR-OK' });
    }

    const parsed = careerFormSchema.safeParse({
      fullName: String(formData.get('fullName') || ''),
      email: String(formData.get('email') || ''),
      position: String(formData.get('position') || ''),
      portfolioUrl: String(formData.get('portfolioUrl') || ''),
      coverNote: String(formData.get('coverNote') || ''),
      sourcePage: String(formData.get('sourcePage') || '/careers'),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed.' },
        { status: 400 }
      );
    }

    const cvEntry = formData.get('cvFile');
    let cvFileName: string | null = null;
    let cvFilePath: string | null = null;

    if (cvEntry instanceof File && cvEntry.size > 0) {
      if (cvEntry.size > 10 * 1024 * 1024) {
        return NextResponse.json({ error: 'CV exceeds 10MB file size limit.' }, { status: 400 });
      }
      const ext = path.extname(cvEntry.name).toLowerCase();
      if (!ALLOWED_CV_EXTENSIONS.has(ext)) {
        return NextResponse.json(
          { error: 'Unsupported CV format. Upload PDF, DOC, or DOCX.' },
          { status: 400 }
        );
      }

      const storedFilename = `${crypto.randomUUID()}${ext}`;
      const arrayBuf = await cvEntry.arrayBuffer();
      const contentType =
        ext === '.pdf'
          ? 'application/pdf'
          : ext === '.docx'
          ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          : 'application/msword';
      await putStoredObject(`cvs/${storedFilename}`, Buffer.from(arrayBuf), contentType);

      cvFileName = cvEntry.name.slice(0, 180);
      cvFilePath = storedFilename;
    }

    const referenceCode = makeReferenceCode(SubmissionType.CAREER);
    const created = await prisma.inboundSubmission.create({
      data: {
        referenceCode,
        type: SubmissionType.CAREER,
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        sourcePage: parsed.data.sourcePage,
        summary: `Applied for ${parsed.data.position}`,
        payloadJson: JSON.stringify({
          fullName: parsed.data.fullName,
          email: parsed.data.email,
          position: parsed.data.position,
          portfolioUrl: parsed.data.portfolioUrl,
          coverNote: parsed.data.coverNote,
        }),
        cvFileName,
        cvFilePath,
      },
    });

    void notifyAdminsOfNewLead({
      submissionType: 'CAREER',
      referenceCode: created.referenceCode,
      title: `Career Application: ${parsed.data.position}`,
      summary: `${parsed.data.fullName} (${parsed.data.email}) applied for ${parsed.data.position}`,
      sourcePage: parsed.data.sourcePage,
    });

    return NextResponse.json(
      { ok: true, id: created.id, referenceCode: created.referenceCode },
      { status: 201 }
    );
  }

  // 2. Handle JSON public form payloads
  let raw: Record<string, unknown>;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON submission.' }, { status: 400 });
  }

  if (typeof raw._hp === 'string' && raw._hp.trim().length > 0) {
    return NextResponse.json({ ok: true, referenceCode: 'SUB-OK' });
  }

  const parsed = jsonUnionSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed.' },
      { status: 400 }
    );
  }

  const data = parsed.data;

  if (data.type === 'NEWSLETTER') {
    const email = data.email.toLowerCase();
    const existing = await prisma.inboundSubmission.findFirst({
      where: { type: SubmissionType.NEWSLETTER, email, deletedAt: null },
    });
    if (existing) {
      return NextResponse.json({
        ok: true,
        alreadySubscribed: true,
        id: existing.id,
        referenceCode: existing.referenceCode,
      });
    }
    const referenceCode = makeReferenceCode(SubmissionType.NEWSLETTER);
    const categoryLabel =
      data.sourcePage === '/blog' ? 'Article Subscriber' : 'Newsletter Subscriber';
    const googleSheetsSync = await appendSubscriberToGoogleSheet({
      referenceCode,
      email,
      sourcePage: data.sourcePage,
      category: categoryLabel,
    });

    const created = await prisma.inboundSubmission.create({
      data: {
        referenceCode,
        type: SubmissionType.NEWSLETTER,
        email,
        sourcePage: data.sourcePage,
        summary: `Newsletter subscription (${email})`,
        payloadJson: JSON.stringify({ email, category: categoryLabel, googleSheetsSync }),
      },
    });

    void notifyAdminsOfNewLead({
      submissionType: 'NEWSLETTER',
      referenceCode: created.referenceCode,
      title: 'New Article / Newsletter Subscriber',
      summary: `${email} subscribed from ${data.sourcePage}`,
      sourcePage: data.sourcePage,
    });

    return NextResponse.json(
      { ok: true, id: created.id, referenceCode: created.referenceCode, googleSheetsSync },
      { status: 201 }
    );
  }

  let fullName: string | null = null;
  let email: string | null = null;
  let companyName: string | null = null;
  let summary = '';
  let extraPayload: Record<string, unknown> = { ...data };
  const referenceCode = makeReferenceCode(data.type as SubmissionType);
  let calendarSync: Awaited<ReturnType<typeof syncBookingToExternalCalendar>> | undefined;
  let contactTargetEmail: string | null = null;

  switch (data.type) {
    case 'PARTNERSHIP':
      companyName = data.orgName;
      summary = `${data.partnershipType} (${data.companySize}) — ${data.primaryGoal.slice(0, 120)}`;
      break;
    case 'CONNECT':
      fullName = data.name;
      email = data.email.toLowerCase();
      summary = `${data.topic ? `[${data.topic}] ` : ''}${data.message.slice(0, 140)}`;
      break;
    case 'BOOKING':
      fullName = data.fullName;
      email = data.email.toLowerCase();
      companyName = data.organizationName;
      calendarSync = await syncBookingToExternalCalendar({
        fullName: data.fullName,
        email: data.email.toLowerCase(),
        organizationName: data.organizationName,
        dateLabel: data.dateLabel,
        timeSlot: data.timeSlot,
        startTimeIso: data.startTimeIso,
        timeZone: data.timeZone,
        callType: data.callType,
        referenceCode,
      });
      summary = `${data.callType || 'Intro Call'} · ${data.dateLabel} @ ${data.timeSlot} (${data.organizationName})`;
      extraPayload = { ...data, calendarSync };
      break;
    case 'WHITE_LABEL':
      email = data.workEmail.toLowerCase();
      companyName = data.companyName;
      summary = `${data.templateTitle} · Timeline: ${data.timeline}`;
      break;
    case 'CONTACT': {
      fullName = data.fullName;
      email = data.email.toLowerCase();
      summary = `${data.enquiryType} — ${data.message.slice(0, 140)}`;
      const settingsRow = await prisma.siteSettings
        .findUnique({ where: { id: 'default' }, select: { contactEmail: true } })
        .catch(() => null);
      contactTargetEmail =
        settingsRow?.contactEmail?.trim() || DEFAULT_SITE_SETTINGS.contactEmail;

      const [emailNotification, googleSheetsSync] = await Promise.all([
        sendAboutContactNotificationEmail({
          to: contactTargetEmail,
          fullName: data.fullName,
          senderEmail: email,
          enquiryType: data.enquiryType,
          message: data.message,
          referenceCode,
          sourcePage: data.sourcePage,
        }),
        appendContactToGoogleSheet({
          referenceCode,
          fullName: data.fullName,
          email,
          enquiryType: data.enquiryType,
          message: data.message,
          sourcePage: data.sourcePage,
        }),
      ]);

      extraPayload = {
        ...data,
        emailNotification,
        googleSheetsSync,
      };
      break;
    }
  }

  const created = await prisma.inboundSubmission.create({
    data: {
      referenceCode,
      type: data.type as SubmissionType,
      fullName,
      email,
      companyName,
      sourcePage: data.sourcePage,
      summary,
      payloadJson: JSON.stringify(extraPayload),
    },
  });

  void notifyAdminsOfNewLead({
    submissionType: data.type,
    referenceCode: created.referenceCode,
    title: `New ${data.type.replace('_', ' ')} Submission`,
    summary,
    sourcePage: data.sourcePage,
    excludeEmails: contactTargetEmail ? [contactTargetEmail] : [],
  });

  return NextResponse.json(
    {
      ok: true,
      id: created.id,
      referenceCode: created.referenceCode,
      ...(calendarSync ? { calendarSync } : {}),
    },
    { status: 201 }
  );
}

