import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Phoennix AI | Who We Are | PhoennixAI',
  description:
    'Phoennix AI is an automation and software agency dedicated to helping organisations lead in the digital era. We design AI agents, automations, and SaaS products.',
  openGraph: {
    title: 'About Phoennix AI | PhoennixAI',
    description:
      'Learn about our vision, mission, delivery process, values in practice, and how we build integrated AI ecosystems and SaaS products.',
    url: 'https://phoennixai.com/about',
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

