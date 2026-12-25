import { notFound, redirect } from 'next/navigation';

const VALID_ADMIN_SECTIONS = new Set([
  'submissions',
  'campaigns',
  'blog',
  'case-studies',
  'careers',
  'team',
  'testimonials',
  'demo-hub',
  'catalog',
  'legal',
  'site-settings',
  'users',
  'security',
  'settings',
]);

export default async function AdminDashboardSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;

  if (section === 'overview') {
    redirect('/admin/dashboard');
  }

  if (!VALID_ADMIN_SECTIONS.has(section)) {
    notFound();
  }

  return null;
}
