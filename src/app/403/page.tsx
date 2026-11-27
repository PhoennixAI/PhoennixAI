import type { Metadata } from 'next';
import ErrorPageView from '@/components/ErrorPageView';

export const metadata: Metadata = {
  title: '403 — Access Restricted | PhoennixAI',
  robots: { index: false, follow: false },
};

export default function ForbiddenPage() {
  return <ErrorPageView code="403" />;
}
