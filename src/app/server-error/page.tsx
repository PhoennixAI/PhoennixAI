import type { Metadata } from 'next';
import ErrorPageView from '@/components/ErrorPageView';

export const metadata: Metadata = {
  title: '500 — Internal Server Error | PhoennixAI',
  robots: { index: false, follow: false },
};

export default function ServerErrorPreviewPage() {
  return <ErrorPageView code="500" />;
}
