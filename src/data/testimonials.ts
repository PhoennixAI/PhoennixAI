export interface TestimonialItem {
  id: string;
  slug: string;
  name: string;
  role: string;
  quote: string;
  avatarUrl: string;
  isPublished: boolean;
  sortOrder: number;
}

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'testimonial-chris-johnson',
    slug: 'chris-johnson',
    name: 'Chris Johnson',
    role: 'SENIOR DIRECTOR, ACME',
    quote:
      'Phoennix AI automated the reporting our team used to chase every week. We now spot problems days earlier and act on them.',
    avatarUrl: '/assets/testimonial-chris.jpg',
    isPublished: true,
    sortOrder: 1,
  },
  {
    id: 'testimonial-john-smith',
    slug: 'john-smith',
    name: 'John Smith',
    role: 'VP OF SALES, GLOBAL ENTERPRISES',
    quote:
      'Their workflows run quietly in the background. Manual follow-ups dropped and our team finally has time for the work that matters.',
    avatarUrl: '/assets/testimonial-john.jpg',
    isPublished: true,
    sortOrder: 2,
  },
  {
    id: 'testimonial-david-thompson',
    slug: 'david-thompson',
    name: 'David Thompson',
    role: 'FOUNDER, TECHSTARTUP',
    quote:
      'From the first diagnostic to production, the process was clear and fast. The system exceeded what we expected.',
    avatarUrl: '/assets/testimonial-david.jpg',
    isPublished: true,
    sortOrder: 3,
  },
];
