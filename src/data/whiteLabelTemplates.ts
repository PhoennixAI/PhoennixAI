export interface WhiteLabelTemplateData {
  id: string;
  iconKey: 'monitor' | 'clock' | 'square';
  title: string;
  modalTitle: string;
  description: string;
  tags: string[];
}

export const DEFAULT_WHITE_LABEL_TEMPLATES: WhiteLabelTemplateData[] = [
  {
    id: 'enterprise-automation-core',
    iconKey: 'monitor',
    title: 'ENTERPRISE AUTOMATION CORE (V2.4)',
    modalTitle: 'Enterprise Automation Core (V2.4)',
    description:
      'Ready-to-deploy modular CRM template featuring native Stripe and Revolut payment hooks with fully white-label operational dashboard.',
    tags: ['#NextJS', '#RevolutAPI', '#StripeAPI'],
  },
  {
    id: 'support-ops-console',
    iconKey: 'clock',
    title: 'SUPPORT OPS CONSOLE (V1.6)',
    modalTitle: 'Support Ops Console (V1.6)',
    description:
      'Ticketing and SLA-tracking core featuring AI-drafted replies and escalation routing, ready for white-label rollout.',
    tags: ['#Postgres', '#WebSockets'],
  },
  {
    id: 'onboarding-flow-kit',
    iconKey: 'square',
    title: 'ONBOARDING FLOW KIT (V1.2)',
    modalTitle: 'Onboarding Flow Kit (V1.2)',
    description:
      'Modular multi-step onboarding and KYC template with integrated document capture and progress persistence, built for rapid reskinning.',
    tags: ['#React', '#S3'],
  },
];

