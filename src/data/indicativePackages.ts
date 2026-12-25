export interface IndicativePackageItem {
  id: string;
  slug: string;
  name: string;
  priceLabel: string;
  description: string;
  features: string[];
  ctaLabel: string;
  isFeatured: boolean;
  featuredBadge: string;
  sortOrder: number;
}

export const DEFAULT_INDICATIVE_PACKAGES: IndicativePackageItem[] = [
  {
    id: 'pkg-audit',
    slug: 'audit',
    name: 'Audit',
    priceLabel: 'Starting at £2,500',
    description:
      'A single operational audit bottleneck mapping, stack review, and a written automation roadmap.',
    features: [
      'Full workflow audit',
      'Written roadmap & ROI model',
      '1 stakeholder review call',
    ],
    ctaLabel: 'DISCUSS SCOPE',
    isFeatured: false,
    featuredBadge: 'MOST POPULAR',
    sortOrder: 1,
  },
  {
    id: 'pkg-automation-build',
    slug: 'automation-build',
    name: 'Automation Build',
    priceLabel: 'Starting at £8,000',
    description:
      'End-to-end pipeline design and deployment for one core workflow, integrated with your existing stack.',
    features: [
      'Everything in Audit',
      'Full pipeline build & deployment',
      '30 days of tuning post-launch',
    ],
    ctaLabel: 'DISCUSS SCOPE',
    isFeatured: true,
    featuredBadge: 'MOST POPULAR',
    sortOrder: 2,
  },
  {
    id: 'pkg-systems-partner',
    slug: 'systems-partner',
    name: 'Systems Partner',
    priceLabel: 'Custom',
    description:
      'Ongoing architecture partnership across multiple systems, with a dedicated build and support cadence.',
    features: [
      'Everything in Automation Build',
      'Multi-system integration',
      'Dedicated monthly capacity',
    ],
    ctaLabel: 'DISCUSS SCOPE',
    isFeatured: false,
    featuredBadge: 'MOST POPULAR',
    sortOrder: 3,
  },
];
