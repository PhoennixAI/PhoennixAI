import { NextResponse } from 'next/server';
import { z, type ZodSchema } from 'zod';

/** Parses a JSON request body and validates it against a Zod schema. */
export async function parseJsonBody<T>(
  request: Request,
  schema: ZodSchema<T>
): Promise<{ data: T; error?: never } | { data?: never; error: NextResponse }> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return {
      error: NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 }),
    };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const message = firstIssue?.message || 'Validation failed.';
    return {
      error: NextResponse.json({ error: message }, { status: 400 }),
    };
  }

  return { data: parsed.data };
}

/** Converts arbitrary headings/titles into clean URL-safe slugs. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid work email address.'),
  password: z.string().min(1, 'Password is required.').max(200),
});

export const verify2faSchema = z.object({
  code: z.string().trim().min(6, 'Verification code is required.').max(16),
  isBackupCode: z.boolean().optional().default(false),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid work email address.'),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(32, 'Invalid reset token.').max(200),
  password: z.string().min(12, 'Password must be at least 12 characters.').max(200),
});

export const blogPostSchema = z.object({
  title: z.string().trim().min(3, 'Title is required.').max(220),
  slug: z.string().trim().max(140).optional(),
  excerpt: z.string().trim().min(10, 'Excerpt is required.'),
  categoryLabel: z.string().trim().min(2, 'Category label is required.').max(80),
  filterKey: z.enum(['STRATEGY', 'USE CASES', 'TECHNICAL']),
  readTime: z.string().trim().min(2).max(40).default('7 min read'),
  author: z.string().trim().min(2).max(80).default('PHOENNIXAI TEAM'),
  dateLabel: z.string().trim().min(2).max(50),
  featuredImage: z.string().trim().max(300).optional().nullable(),
  imagePosition: z.string().trim().max(40).optional().nullable(),
  sections: z
    .array(
      z.object({
        heading: z.string().trim().min(2, 'Section heading is required.'),
        body: z.string().trim().min(5, 'Section body is required.'),
      })
    )
    .min(1, 'At least one article section is required.'),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export const caseStudySchema = z.object({
  clientName: z.string().trim().min(2, 'Client name is required.').max(120),
  slug: z.string().trim().max(140).optional(),
  metricHighlight: z.string().trim().min(2, 'Metric highlight is required.').max(120),
  infrastructureType: z.string().trim().min(2).max(120).default('PRODUCTION READY PIPELINE'),
  headline: z.string().trim().min(5, 'Headline is required.').max(220),
  dateLabel: z.string().trim().min(2).max(50),
  summary: z.string().trim().min(10, 'Summary is required.'),
  techStack: z.array(z.string().trim().min(1)).default([]),
  bottleneck: z.string().trim().min(10, 'Bottleneck description is required.'),
  architecture: z.string().trim().min(10, 'Architecture description is required.'),
  financialImpact: z.string().trim().min(10, 'Financial impact description is required.'),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const careerRoleSchema = z.object({
  title: z.string().trim().min(2, 'Position title is required.').max(120),
  slug: z.string().trim().max(140).optional(),
  displayName: z.string().trim().min(2, 'Display name is required.').max(120),
  team: z.string().trim().min(2, 'Team is required.').max(80),
  locationType: z.string().trim().min(2, 'Location / Type is required.').max(120),
  summary: z.string().trim().min(10, 'Role summary is required.'),
  deliverables: z.array(z.string().trim().min(2)).min(1, 'Provide at least one deliverable.'),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const whiteLabelSchema = z.object({
  title: z.string().trim().min(2, 'Template title is required.').max(120),
  slug: z.string().trim().max(140).optional(),
  modalTitle: z.string().trim().min(2, 'Modal title is required.').max(120),
  description: z.string().trim().min(10, 'Description is required.'),
  tags: z.array(z.string().trim().min(1)).default([]),
  iconKey: z.enum(['monitor', 'clock', 'square']).default('monitor'),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const faqSchema = z.object({
  question: z.string().trim().min(5, 'Question is required.'),
  answer: z.string().trim().min(5, 'Answer is required.'),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(true),
});

const optionalHttpUrl = z
  .string()
  .trim()
  .max(500, 'URL must be 500 characters or fewer.')
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Please enter a valid http:// or https:// URL, or leave blank.' }
  );

export const siteSettingsSchema = z.object({
  instagramUrl: optionalHttpUrl,
  linkedinUrl: optionalHttpUrl,
  facebookUrl: optionalHttpUrl,
  twitterUrl: optionalHttpUrl,
  pinterestUrl: optionalHttpUrl,
  contactEmail: z.string().trim().email('Please provide a valid contact email.').max(191),
  officeAddress: z.string().trim().min(3, 'Office address is required.').max(255),
  registeredAddress: z.string().trim().min(3, 'Registered address is required.').max(255),
  operationalHours: z.string().trim().min(2, 'Operational hours are required.').max(160),
  responseProtocol: z.string().trim().min(2, 'Response protocol is required.').max(200),
});

export const newsCampaignSchema = z.object({
  subject: z.string().trim().min(3, 'Campaign subject is required.').max(220),
  previewText: z.string().trim().max(255).optional().nullable(),
  bodyText: z.string().trim().min(10, 'Campaign message body is required.'),
  ctaLabel: z.string().trim().max(120).optional().nullable(),
  ctaUrl: optionalHttpUrl.optional().nullable().transform((v) => v ?? ''),
});

export const addSubscriberSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').max(191),
});

const optionalAssetOrHttpUrl = z
  .string()
  .trim()
  .max(500, 'URL must be 500 characters or fewer.')
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith('/') && !val.startsWith('//')) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Provide a relative /path or valid http(s):// URL, or leave blank.' }
  );

export const legalDocumentSchema = z.object({
  title: z.string().trim().min(2, 'Document title is required.').max(180),
  eyebrow: z.string().trim().min(2, 'Eyebrow label is required.').max(100),
  summary: z.string().trim().min(10, 'Summary is required.').max(1200),
  effectiveDate: z.string().trim().min(2, 'Effective date is required.').max(80),
  version: z.string().trim().min(1, 'Version label is required.').max(40),
  contentHtml: z.string().trim().min(20, 'Document body content is required.'),
  isPublished: z.boolean().default(true),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.').max(120),
  email: z.string().trim().email('Please provide a valid email address.').max(191),
  jobTitle: z
    .string()
    .trim()
    .max(120, 'Job title must be 120 characters or fewer.')
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  avatarUrl: optionalAssetOrHttpUrl
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  themePreference: z.enum(['LIGHT', 'DARK', 'SYSTEM']).default('SYSTEM'),
  notifyNewLead: z.boolean().default(true),
  notifyContentPublished: z.boolean().default(false),
});

export const selfDeleteAccountSchema = z.object({
  password: z.string().min(1, 'Current password is required to delete your account.').max(200),
  confirmEmail: z.string().trim().email('Please enter your account email to confirm.'),
});

export const workspaceSettingsSchema = z.object({
  workspaceName: z.string().trim().min(2, 'Workspace name is required.').max(120),
  workspaceIconUrl: optionalAssetOrHttpUrl
    .optional()
    .default('/logo.png')
    .transform((v) => (v && v.length > 0 ? v : '/logo.png')),
  enforceTwoFactor: z.boolean().default(false),
  googleSheetsMode: z.enum(['AUTO', 'WEBHOOK', 'SERVICE_ACCOUNT', 'DISABLED']).default('AUTO'),
  googleSheetWebhookUrl: optionalHttpUrl.optional().default(''),
  googleSpreadsheetId: z.string().trim().max(200).optional().default(''),
  googleSheetSubscribersTab: z
    .string()
    .trim()
    .min(1, 'Subscribers sheet tab name is required.')
    .max(120)
    .default('Subscribers'),
  googleSheetContactTab: z
    .string()
    .trim()
    .min(1, 'About Contacts sheet tab name is required.')
    .max(120)
    .default('About Contacts'),
});

