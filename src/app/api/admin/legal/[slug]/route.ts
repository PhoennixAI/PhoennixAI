import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { isLegalSlug, LEGAL_ROUTE_MAP } from '@/data/legalDocuments';
import { ensureLegalDocumentsSeeded } from '@/lib/legal';
import { legalDocumentSchema, parseJsonBody } from '@/lib/validation';
import { sanitizeDocumentHtml } from '@/lib/sanitize-html';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { notifyAdminsOfPublishedContent } from '@/lib/notifications';

export async function PUT(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  const { slug } = await context.params;
  if (!isLegalSlug(slug)) {
    return NextResponse.json({ error: 'Unknown legal/security document slug.' }, { status: 404 });
  }

  const parsed = await parseJsonBody(request, legalDocumentSchema);
  if (parsed.error) return parsed.error;

  await ensureLegalDocumentsSeeded();
  const data = parsed.data;
  const cleanHtml = sanitizeDocumentHtml(data.contentHtml);
  if (!cleanHtml) {
    return NextResponse.json(
      {
        error:
          'Document body did not contain any supported safe HTML. Embedded iframes must use an https:// or relative / URL.',
      },
      { status: 400 }
    );
  }

  const updated = await prisma.legalDocument.update({
    where: { slug },
    data: {
      title: data.title,
      eyebrow: data.eyebrow,
      summary: data.summary,
      effectiveDate: data.effectiveDate,
      version: data.version,
      contentHtml: cleanHtml,
      isPublished: data.isPublished,
      updatedBy: auth.admin.email,
    },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'LEGAL_DOCUMENT_UPDATED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Updated ${updated.title} (${updated.slug}) · ${updated.version} · Published: ${updated.isPublished}`,
  });

  if (updated.isPublished) {
    void notifyAdminsOfPublishedContent({
      actorId: auth.admin.id,
      actorName: auth.admin.fullName,
      contentType: 'Legal / Security Policy',
      title: updated.title,
      publicPath: LEGAL_ROUTE_MAP[slug],
    });
  }

  return NextResponse.json({ item: updated });
}

