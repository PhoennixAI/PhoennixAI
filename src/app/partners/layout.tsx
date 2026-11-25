import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Partnership Programme | Ecosystem Integration | PhoennixAI',
  description:
    'We partner with leading technical organizations to deploy high-performance AI solutions across enterprise networks. Explore our Technology, Referral, Delivery, and Reseller partnership pathways.',
  openGraph: {
    title: 'Partnership Programme | PhoennixAI',
    description:
      'Ecosystem integration, partnership models, benefits, and operational protocols for enterprise technology providers, systems integrators, consultancies, and value-added resellers.',
    url: 'https://phoennixai.com/partners',
  },
};

export default function PartnersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

