import type { Metadata } from 'next';
import ErrorPageView from '@/components/ErrorPageView';

export const metadata: Metadata = {
  title: '503 — Service Unavailable | PhoennixAI',
  robots: { index: false, follow: false },
};

export default function ServiceUnavailablePage() {
  return <ErrorPageView code="503" />;
}
