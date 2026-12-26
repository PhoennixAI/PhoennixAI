import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Demo Hub | PhoennixAI',
  description:
    'Explore PhoennixAI tools right in your browser, preview Kaizen OS, book hands-on team workshops, or explore frontier research initiatives.',
};

export default function DemoHubLayout({ children }: { children: React.ReactNode }) {
  return children;
}
