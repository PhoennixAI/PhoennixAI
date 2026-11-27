import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import LegalDocumentView from '@/components/LegalDocumentView';
import { getLegalDocumentBySlug, getPublishedLegalSlugs } from '@/lib/legal';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const doc = await getLegalDocumentBySlug('terms-and-conditions');
  if (!doc) {
    return {
      title: 'Document Unavailable | PhoennixAI',
      robots: { index: false, follow: false },
    };
  }
  return {
    title: `${doc.title} | PhoennixAI`,
    description: doc.summary,
  };
}

export default async function TermsAndConditionsPage() {
  const doc = await getLegalDocumentBySlug('terms-and-conditions');
  if (!doc) notFound();
  const publishedSlugs = await getPublishedLegalSlugs();
  return <LegalDocumentView document={doc} publishedSlugs={publishedSlugs} />;
}

