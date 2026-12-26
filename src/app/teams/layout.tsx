import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Meet The Team | PhoennixAI',
  description:
    'Engineers, designers and operators building AI-powered operating systems for modern organisations. A small, senior team, accountable for every workflow we automate.',
  openGraph: {
    title: 'Meet The Team | PhoennixAI',
    description:
      'Engineers, designers and operators building AI-powered operating systems for modern organisations.',
    url: 'https://phoennixai.com/teams',
  },
};

export default function TeamsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
