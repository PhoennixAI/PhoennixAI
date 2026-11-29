import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Client Case Studies | Solutions Hub | PhoennixAI',
  description:
    'Verified production AI automation deployments, architectural blueprints, and measurable ROI case studies across enterprise clients.',
};

export default function CaseStudiesHubLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

