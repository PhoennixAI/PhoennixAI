import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Architectural AI & Workflow Automation | Solutions Hub | PhoennixAI',
  description:
    'We engineer cold, precise, enterprise-grade AI systems and operational pipelines. Eradicating friction, scaling capability, and enforcing structural logic across high-stakes business environments.',
  openGraph: {
    title: 'Architectural AI & Workflow Automation | PhoennixAI Solutions Hub',
    description:
      'Enterprise-grade systems architecture, deterministic AI integration, and zero-bloat product design for scaling companies, government, and educational institutions.',
    url: 'https://phoennixai.com/services',
  },
};

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

