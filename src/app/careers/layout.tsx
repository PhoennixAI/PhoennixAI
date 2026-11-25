import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Careers | Build The Infrastructure Of Tomorrow | PhoennixAI',
  description:
    'We hire for operational excellence, rigorous logic, and the capacity to architect scale within high-density environments. Explore open roles and apply to join PhoennixAI.',
  openGraph: {
    title: 'Careers | PhoennixAI',
    description:
      'Operating environment, structural advantages, and open engineering, strategy, deployment, and data science roles at PhoennixAI.',
    url: 'https://phoennixai.com/careers',
  },
};

export default function CareersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

