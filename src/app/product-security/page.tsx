import type { Metadata } from 'next';
import LegalDocumentView from '@/components/LegalDocumentView';
import { getLegalDocumentBySlug } from '@/lib/legal';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const doc = await getLegalDocumentBySlug('product-security');
  return {
    title: `${doc.title} | PhoennixAI`,
    description: doc.summary,
  };
}

export default async function ProductSecurityPage() {
  const doc = await getLegalDocumentBySlug('product-security');
  return <LegalDocumentView document={doc} />;
}

