export type DemoFilterCategory =
  | 'ALL PRODUCTS'
  | 'NEW RELEASES'
  | 'TRAINING'
  | 'GAMING'
  | 'RESEARCH'
  | 'PARTNERS'
  | 'COMMUNITY';

export type DemoCatalogCategory = Exclude<DemoFilterCategory, 'ALL PRODUCTS'>;

export type DemoSlideActionType = 'scroll' | 'connect' | 'filter-research' | 'link';

export interface DemoCarouselSlideItem {
  id: string;
  slug: string;
  eyebrow?: string | null;
  title: string;
  description: string;
  ctaLabel: string;
  actionType: DemoSlideActionType;
  actionTarget?: string | null;
  artworkSrc: string;
  artworkAlt: string;
  meshBgSrc?: string | null;
  waveBgSrc?: string | null;
  fullBleedArtwork: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export interface DemoCatalogAction {
  label: string;
  href?: string;
  connectTopic?: string;
}

export interface DemoCatalogItemData {
  id: string;
  slug: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  badge?: string | null;
  badgeVariant: 'olive' | 'muted';
  categories: DemoCatalogCategory[];
  primaryAction: DemoCatalogAction;
  secondaryAction?: DemoCatalogAction;
  isPublished: boolean;
  sortOrder: number;
}

export const DEMO_FILTER_TABS: DemoFilterCategory[] = [
  'ALL PRODUCTS',
  'NEW RELEASES',
  'TRAINING',
  'GAMING',
  'RESEARCH',
  'PARTNERS',
  'COMMUNITY',
];

export const DEMO_CATALOG_CATEGORIES: DemoCatalogCategory[] = [
  'NEW RELEASES',
  'TRAINING',
  'GAMING',
  'RESEARCH',
  'PARTNERS',
  'COMMUNITY',
];

export const DEFAULT_DEMO_SLIDES: DemoCarouselSlideItem[] = [
  {
    id: 'slide-work-smarter',
    slug: 'work-smarter',
    eyebrow: null,
    title: 'Work Smarter, Every Day',
    description:
      'Explore our tools right in your browser or book a live walkthrough with our team. No sign-up required.',
    ctaLabel: 'TRY A LIVE DEMO',
    actionType: 'scroll',
    actionTarget: null,
    artworkSrc: '/Background1.png',
    artworkAlt: 'Connected workflow nodes and automation interfaces',
    meshBgSrc: '/2e348da96e278565c1f6828554130d6e185ddbe3.png',
    waveBgSrc: '/1d335c7860562e6c5119a93406279d00f1a72526.png',
    fullBleedArtwork: false,
    isPublished: true,
    sortOrder: 1,
  },
  {
    id: 'slide-kaizen-os',
    slug: 'kaizen-os',
    eyebrow: 'NEW RELEASE',
    title: 'Kaizen OS',
    description:
      'Where human teams and AI team up to run enterprise operations as one.',
    ctaLabel: 'JOIN THE WAITLIST',
    actionType: 'connect',
    actionTarget: 'Kaizen OS',
    artworkSrc: '/c0f90dfdd8bbe34b737fb6795023ec6e44370e6b.png',
    artworkAlt: 'Kaizen OS enterprise workstation showing live AI workflows',
    meshBgSrc: '/2e348da96e278565c1f6828554130d6e185ddbe3.png',
    waveBgSrc: '/1d335c7860562e6c5119a93406279d00f1a72526.png',
    fullBleedArtwork: false,
    isPublished: true,
    sortOrder: 2,
  },
  {
    id: 'slide-innovation-research',
    slug: 'innovation-research',
    eyebrow: null,
    title: 'Innovation & Research',
    description:
      'Exploring new frontiers in science, data, and intelligent tools built for the future.',
    ctaLabel: 'EXPLORE',
    actionType: 'filter-research',
    actionTarget: 'RESEARCH',
    artworkSrc: '/1d1418f61d9cad87c674d2d0aa1a8e7fb012d7ac.png',
    artworkAlt: 'Crystal molecular lattice inside orbital research rings',
    meshBgSrc: '/2e348da96e278565c1f6828554130d6e185ddbe3.png',
    waveBgSrc: '/1d335c7860562e6c5119a93406279d00f1a72526.png',
    fullBleedArtwork: false,
    isPublished: true,
    sortOrder: 3,
  },
];

export const DEFAULT_DEMO_CATALOG_ITEMS: DemoCatalogItemData[] = [
  {
    id: 'demo-kaizen-os',
    slug: 'kaizen-os',
    title: 'Kaizen OS',
    description:
      'An AI internal business operating system where human teams and AI partner up to run enterprise operations as one.',
    badge: 'NEW RELEASE',
    badgeVariant: 'olive',
    categories: ['NEW RELEASES'],
    primaryAction: {
      label: 'JOIN WAITLIST',
      connectTopic: 'Kaizen OS Waitlist',
    },
    secondaryAction: {
      label: 'EXPLORE KAIZEN OS',
      connectTopic: 'Explore Kaizen OS',
    },
    isPublished: true,
    sortOrder: 1,
  },
  {
    id: 'demo-ai-confidence-starter',
    slug: 'ai-confidence-starter',
    title: 'AI Confidence Starter',
    description:
      'A relaxed, jargon-free introduction to using smart tools safely in your daily routine.',
    badge: null,
    badgeVariant: 'olive',
    categories: ['TRAINING'],
    primaryAction: {
      label: 'TRY INTERACTIVE DEMO',
      href: '/solutions-hub/ai-customer-helpdesk',
    },
    secondaryAction: {
      label: 'BOOK SESSION',
      connectTopic: 'AI Confidence Starter: Book Session',
    },
    isPublished: true,
    sortOrder: 2,
  },
  {
    id: 'demo-hands-on-workshops',
    slug: 'hands-on-workshops',
    title: 'Hands-On Team Workshops',
    description:
      'Live, interactive sessions tailored to help your staff save time on their actual day-to-day work.',
    badge: null,
    badgeVariant: 'olive',
    categories: ['TRAINING'],
    primaryAction: {
      label: 'BOOK SESSION',
      connectTopic: 'Hands-On Team Workshops: Book Session',
    },
    isPublished: true,
    sortOrder: 3,
  },
  {
    id: 'demo-drug-discovery',
    slug: 'drug-discovery',
    title: 'Drug Discovery & Therapy Modeling',
    description:
      'Explore promising new treatments and simulate how therapies interact in the body before costly lab trials begin.',
    badge: 'COMING SOON',
    badgeVariant: 'muted',
    categories: ['RESEARCH'],
    primaryAction: {
      label: 'EXPLORE NOW',
      connectTopic: 'Drug Discovery & Therapy Modeling',
    },
    isPublished: true,
    sortOrder: 4,
  },
  {
    id: 'demo-biotech-insights',
    slug: 'biotech-insights',
    title: 'Biotech & Molecular Insights',
    description:
      'Map complex biological structures and uncover hidden patterns in health data to speed up life-saving breakthroughs.',
    badge: 'COMING SOON',
    badgeVariant: 'muted',
    categories: ['RESEARCH'],
    primaryAction: {
      label: 'EXPLORE NOW',
      connectTopic: 'Biotech & Molecular Insights',
    },
    isPublished: true,
    sortOrder: 5,
  },
  {
    id: 'demo-phoennixai-alliance',
    slug: 'phoennixai-alliance',
    title: 'Phoennixai Alliance Group (PAG)',
    description:
      'A collective of purpose-driven companies building, researching, and solving big challenges together for the common good of humanity.',
    badge: null,
    badgeVariant: 'olive',
    categories: ['PARTNERS'],
    primaryAction: {
      label: 'EXPLORE NOW',
      href: '/partners',
    },
    isPublished: true,
    sortOrder: 6,
  },
  {
    id: 'demo-universities-labs',
    slug: 'universities-labs',
    title: 'Universities & Research Labs',
    description:
      'Collaborating with curious minds, educators, and scientists to shape the next generation of helpful technology.',
    badge: null,
    badgeVariant: 'olive',
    categories: ['RESEARCH', 'PARTNERS'],
    primaryAction: {
      label: 'EXPLORE NOW',
      connectTopic: 'Universities & Research Labs',
    },
    isPublished: true,
    sortOrder: 7,
  },
];
