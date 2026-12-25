'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface SolutionsSubnavProps {
  title?: string;
  subtitle?: string;
  subnavFirst?: boolean;
}

const SUBNAV_ITEMS = [
  { href: '/solutions-hub/in-house-labs', label: '01 / IN-HOUSE LABS' },
  { href: '/solutions-hub/case-studies', label: '02 / CASE STUDIES' },
  {
    href: '/solutions-hub/white-label-marketplace',
    label: '03 / WHITE-LABEL MARKETPLACE',
  },
];

export default function SolutionsSubnav({
  title = 'SOLUTIONS ECOSYSTEM',
  subtitle = 'Real code. Deployed architecture. Explore our active internal labs, client case studies, and white-label core templates built for enterprise scale.',
  subnavFirst,
}: SolutionsSubnavProps) {
  const pathname = usePathname() || '';
  const placeSubnavOnTop =
    subnavFirst ?? (pathname !== '' && pathname !== '/solutions-hub');

  const isActive = (href: string) => {
    if (href === '/solutions-hub/in-house-labs') {
      return (
        pathname.startsWith('/solutions-hub/in-house-labs') ||
        pathname.startsWith('/solutions-hub/ai-customer-helpdesk') ||
        pathname.startsWith('/solutions-hub/ai-cost-optimiser')
      );
    }
    return pathname.startsWith(href);
  };

  const subnavBar = (
    <nav
      className={`solutions-subnav ${placeSubnavOnTop ? 'solutions-subnav-top' : ''}`}
      aria-label="Solutions Hub Sections"
    >
      <div className="container">
        <div className="solutions-subnav-links">
          {SUBNAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`solutions-subnav-link ${active ? 'active' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );

  const heroSection = (
    <section
      className={`solutions-hero-section ${
        placeSubnavOnTop ? 'solutions-hero-after-subnav' : ''
      }`}
    >
      <div className="container">
        <div data-aos="fade-up" data-aos-duration="600">
          <h1 className="solutions-hero-title">{title}</h1>
          <p className="solutions-hero-subtitle">{subtitle}</p>
        </div>
      </div>
    </section>
  );

  if (placeSubnavOnTop) {
    return (
      <>
        {subnavBar}
        {heroSection}
      </>
    );
  }

  return (
    <>
      {heroSection}
      {subnavBar}
    </>
  );
}
