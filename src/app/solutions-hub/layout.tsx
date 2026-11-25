import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Solutions Ecosystem | Solutions Hub | PhoennixAI',
  description:
    'Real code. Deployed architecture. Explore our active internal labs, interactive live sandboxes, client case studies, and white-label core templates built for enterprise scale.',
  openGraph: {
    title: 'Solutions Ecosystem | PhoennixAI Solutions Hub',
    description:
      'Explore AI Customer Helpdesk, AI Cost Optimiser live sandboxes, client case studies, and white-label enterprise automation templates.',
    url: 'https://phoennixai.com/solutions-hub',
  },
};

export default function SolutionsHubLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

