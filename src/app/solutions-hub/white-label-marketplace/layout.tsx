import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'White-Label Marketplace | Solutions Hub | PhoennixAI',
  description:
    'Ready-to-deploy enterprise white-label AI automation cores, support consoles, and onboarding kits for rapid client reskinning.',
};

export default function WhiteLabelMarketplaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

