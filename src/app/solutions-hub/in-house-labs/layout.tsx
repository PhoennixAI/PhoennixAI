import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'In-House Labs | Solutions Hub | PhoennixAI',
  description:
    'Interactive production sandboxes engineered by PhoennixAI: AI Customer Helpdesk and AI Cost Optimiser.',
};

export default function InHouseLabsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

