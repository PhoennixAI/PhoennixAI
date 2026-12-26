'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface SolutionsSubnavProps {
  title?: string;
  subtitle?: string;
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
}: SolutionsSubnavProps) {
  const pathname = usePathname() || '';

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

  return (
    <>
      <section className="solutions-hero-section">
        <div className="container">
          <div data-aos="fade-up" data-aos-duration="600">
            <h1 className="solutions-hero-title">{title}</h1>
            <p className="solutions-hero-subtitle">{subtitle}</p>
          </div>
        </div>
      </section>

      <nav className="solutions-subnav" aria-label="Solutions Hub Sections">
        <div className="container">
          <div className="solutions-subnav-links">
            {SUBNAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`solutions-subnav-link ${
                  isActive(item.href) ? 'active' : ''
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </>
  );
}

