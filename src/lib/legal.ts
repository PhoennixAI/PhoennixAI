import { prisma } from '@/lib/prisma';
import {
  DEFAULT_LEGAL_DOCUMENTS,
  LEGAL_SLUGS,
  type LegalDocumentItem,
  type LegalSlug,
} from '@/data/legalDocuments';

/** Ensures all four canonical legal/security policy documents exist in the database. */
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

/**
 * Loads a legal/security document by slug from the database.
 * Returns null if the row exists and is explicitly unpublished (draft).
 */
export async function getLegalDocumentBySlug(
  slug: LegalSlug
): Promise<LegalDocumentItem | null> {
  const fallback =
    DEFAULT_LEGAL_DOCUMENTS.find((d) => d.slug === slug) ?? DEFAULT_LEGAL_DOCUMENTS[0];
  try {
    const row = await prisma.legalDocument.findUnique({ where: { slug } });
    if (row) {
      if (!row.isPublished) {
        return null;
      }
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
    // Graceful static fallback when the database is temporarily unavailable during build
  }
  return fallback;
}

/** Returns slugs of legal/security documents currently marked as published. */
export async function getPublishedLegalSlugs(): Promise<LegalSlug[]> {
  try {
    const rows = await prisma.legalDocument.findMany({
      select: { slug: true, isPublished: true },
    });
    if (rows.length > 0) {
      return rows.filter((r) => r.isPublished).map((r) => r.slug as LegalSlug);
    }
  } catch {
    // Graceful fallback when the database is unavailable
  }
  return [...LEGAL_SLUGS];
}

