import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Blog | Enterprise AI, Examined In Practice | PhoennixAI',
  description:
    'Pragmatic insights on AI architecture, operating costs, and governance. Built for the leaders who design, deploy, and manage the systems.',
  openGraph: {
    title: 'Enterprise AI, Examined In Practice | PhoennixAI Blog',
    description:
      'In-depth articles, operational audit frameworks, white-label infrastructure guides, and practical starting points for enterprise AI leaders.',
    url: 'https://phoennixai.com/blog',
  },
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

