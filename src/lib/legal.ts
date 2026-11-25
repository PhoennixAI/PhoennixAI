import { prisma } from '@/lib/prisma';
import {
  DEFAULT_LEGAL_DOCUMENTS,
  type LegalDocumentItem,
  type LegalSlug,
} from '@/data/legalDocuments';

/** Ensures all four canonical legal/security policy documents exist in MySQL. */
export async function ensureLegalDocumentsSeeded(): Promise<void> {
  for (const doc of DEFAULT_LEGAL_DOCUMENTS) {
    await prisma.legalDocument.upsert({
      where: { slug: doc.slug },
      update: {},
      create: {
        slug: doc.slug,
        title: doc.title,
        eyebrow: doc.eyebrow,
        summary: doc.summary,
        effectiveDate: doc.effectiveDate,
        version: doc.version,
        contentHtml: doc.contentHtml,
        isPublished: doc.isPublished,
      },
    });
  }
}

/** Loads a legal/security document by slug from MySQL with safe static fallback. */
export async function getLegalDocumentBySlug(slug: LegalSlug): Promise<LegalDocumentItem> {
  const fallback =
    DEFAULT_LEGAL_DOCUMENTS.find((d) => d.slug === slug) ?? DEFAULT_LEGAL_DOCUMENTS[0];
  try {
    const row = await prisma.legalDocument.findUnique({ where: { slug } });
    if (row && row.isPublished) {
      return {
        slug: row.slug as LegalSlug,
        title: row.title,
        eyebrow: row.eyebrow,
        summary: row.summary,
        effectiveDate: row.effectiveDate,
        version: row.version,
        contentHtml: row.contentHtml,
        isPublished: row.isPublished,
        updatedAt: row.updatedAt.toISOString(),
      };
    }
  } catch {
    // Graceful static fallback when MySQL is temporarily unavailable during build
  }
  return fallback;
}

