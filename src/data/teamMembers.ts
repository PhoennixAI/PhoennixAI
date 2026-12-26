export interface TeamMemberItem {
  id: string;
  slug: string;
  name: string;
  role: string;
  specialty: string;
  bio: string;
  imageUrl: string;
  linkedinUrl?: string | null;
  email?: string | null;
  isPublished: boolean;
  sortOrder: number;
}

export const DEFAULT_TEAM_MEMBERS: TeamMemberItem[] = [
  {
    id: 'team-valerie-wilcox',
    slug: 'valerie-wilcox',
    name: 'Valerie Wilcox',
    role: 'Founder and CEO',
    specialty: 'AI Strategy & Enterprise Governance',
    bio: 'Leads PhoennixAI’s strategic direction, enterprise partnerships, and delivery governance—turning complex operational bottlenecks into accountable, measurable AI systems.',
    imageUrl: '/assets/530464ff4e5866910336750296e168d95002ddf1.png',
    linkedinUrl: null,
    email: null,
    isPublished: true,
    sortOrder: 1,
  },
  {
    id: 'team-precious-onwukwe',
    slug: 'precious-onwukwe',
    name: 'Precious Onwukwe',
    role: 'CTO • Enterprise cloud architecture',
    specialty: 'Cloud Infrastructure & Private VPC AI',
    bio: 'Architects resilient multi-agent pipelines, private VPC deployments, and zero-downtime cloud infrastructure built for regulated enterprise workloads.',
    imageUrl: '/assets/82f9688b61fee145fb8e0bd31f1083e04bad8613.png',
    linkedinUrl: null,
    email: null,
    isPublished: true,
    sortOrder: 2,
  },
  {
    id: 'team-kai-rui-hsu',
    slug: 'kai-rui-hsu',
    name: 'Kai-Rui Hsu',
    role: 'Lead Software Engineer',
    specialty: 'Full-Stack Systems & Agent Orchestration',
    bio: 'Leads core software engineering across web platforms, deterministic API integrations, and production LLM orchestration layers.',
    imageUrl: '/assets/24b243410b44ae2934dabf55deb4402fd3260721.png',
    linkedinUrl: null,
    email: null,
    isPublished: true,
    sortOrder: 3,
  },
  {
    id: 'team-michael-usiayo',
    slug: 'michael-usiayo',
    name: 'Michael Usiayo',
    role: 'Lead Product Designer',
    specialty: 'Design Systems & Operational UX',
    bio: 'Shapes human-in-the-loop control planes, design systems, and clear visual interfaces that make autonomous enterprise software intuitive to operate.',
    imageUrl: '/assets/c930592bc99ac4b1034f1f7679b5dc4838122125.png',
    linkedinUrl: null,
    email: null,
    isPublished: true,
    sortOrder: 4,
  },
  {
    id: 'team-emmanuella-adio',
    slug: 'emmanuella-adio',
    name: 'Emmanuella Adio',
    role: 'Product Designer',
    specialty: 'User Research & Interface Craft',
    bio: 'Designs accessible product workflows, interactive prototypes, and end-to-end user journeys tailored to real operational teams.',
    imageUrl: '/assets/65e005b7cc011fca2103118f820f40daa8af2565.png',
    linkedinUrl: null,
    email: null,
    isPublished: true,
    sortOrder: 5,
  },
  {
    id: 'team-mr-green',
    slug: 'mr-green',
    name: 'Mr Green',
    role: 'DevOps',
    specialty: 'CI/CD Reliability & Security Hardening',
    bio: 'Automates build pipelines, observability telemetry, container hardening, and high-availability release workflows across client environments.',
    imageUrl: '/assets/de3ffcc63d36b94f5bccd512dd34d0d7050a158d.png',
    linkedinUrl: null,
    email: null,
    isPublished: true,
    sortOrder: 6,
  },
];
