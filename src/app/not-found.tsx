import type { Metadata } from 'next';
import ErrorPageView from '@/components/ErrorPageView';

export const metadata: Metadata = {
  title: '404 — Page Not Found | PhoennixAI',
  robots: { index: false, follow: false },
};

export default function NotFoundPage() {
  return <ErrorPageView code="404" />;
}
