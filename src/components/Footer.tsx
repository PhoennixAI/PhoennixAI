'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Mail,
  MapPin,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { DEFAULT_SITE_SETTINGS, type SiteSettingsData } from '@/lib/site-settings';
import { ACADEMY_URL } from '@/lib/cal-links';

interface FooterProps {
  onOpenDemo: () => void;
}

const DEFAULT_LEGAL_LINKS = [
  { slug: 'terms-and-conditions', href: '/terms-and-conditions', label: 'Terms & Conditions' },
  { slug: 'privacy-policy', href: '/privacy-policy', label: 'Privacy Policy' },
  { slug: 'cookie-policy', href: '/cookie-policy', label: 'Cookie Policy' },
  { slug: 'product-security', href: '/product-security', label: 'Product Security' },
] as const;

export default function Footer({ onOpenDemo }: FooterProps) {
  const [settings, setSettings] = useState<SiteSettingsData>(DEFAULT_SITE_SETTINGS);
  const [publishedLegalSlugs, setPublishedLegalSlugs] = useState<string[]>(
    DEFAULT_LEGAL_LINKS.map((l) => l.slug)
  );

  useEffect(() => {
    fetch('/api/public/content?type=site-settings')
      .then((res) => res.json())
      .then((data) => {
        if (data?.settings) {
          setSettings((prev) => ({ ...prev, ...data.settings }));
        }
      })
      .catch(() => {});

    fetch('/api/public/content?type=legal')
      .then((res) => res.json())
      .then((data) => {
        if (!data?.fallback && Array.isArray(data?.items)) {
          setPublishedLegalSlugs(
            data.items.map((d: { slug: string }) => d.slug)
          );
        }
      })
      .catch(() => {});
  }, []);

  const visibleLegalLinks = DEFAULT_LEGAL_LINKS.filter((l) =>
    publishedLegalSlugs.includes(l.slug)
  );

  const linkProps = (url: string) => {
    const trimmed = url.trim();
    if (!trimmed) {
      return {
        href: '#',
        onClick: (e: React.MouseEvent<HTMLAnchorElement>) => e.preventDefault(),
      };
    }
    return {
      href: trimmed,
      target: '_blank' as const,
      rel: 'noopener noreferrer',
    };
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top-grid">
          {/* Column 1: Brand & Description */}
          <div className="footer-brand-col">
            {/* <a href="#" aria-label="PhoennixAI Home">
              <Image
                src="/logo.png"
                alt="PhoennixAI"
                width={150}
                height={54}
                style={{ objectFit: 'contain', height: '38px', width: 'auto' }}
              />
            </a> */}
             <Link href="/" className="nav-logo-link" aria-label="PhoennixAI Home">
            <Image
              src="/logo-mark.png"
              alt=""
              width={18}
              height={18}
              priority
              className="nav-logo-mark"
            />
            <span className="nav-brand-wordmark" style={{fontSize: "19px"}}>
              Phoenn<span className="nav-brand-accent" style={{fontSize: "19px"}}>ix</span>AI
            </span>
          </Link>

            <p className="footer-desc">
              We create AI powered operating systems for modern businesses. Automating workflow, enhancing customer support and turning data into decisions.
            </p>

            <div className="footer-socials" aria-label="Social Profiles">
              {/* Instagram */}
              <a {...linkProps(settings.instagramUrl)} className="footer-social-icon" aria-label="Instagram">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
                </svg>
              </a>
              {/* LinkedIn */}
              <a {...linkProps(settings.linkedinUrl)} className="footer-social-icon" aria-label="LinkedIn">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                  <rect width="4" height="12" x="2" y="9"/>
                  <circle cx="4" cy="4" r="2"/>
                </svg>
              </a>
              {/* Facebook */}
              <a {...linkProps(settings.facebookUrl)} className="footer-social-icon" aria-label="Facebook">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                </svg>
              </a>
              {/* X / Twitter */}
              <a {...linkProps(settings.twitterUrl)} className="footer-social-icon" aria-label="X Twitter">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              {/* Pinterest */}
              <a {...linkProps(settings.pinterestUrl)} className="footer-social-icon" aria-label="Pinterest">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 4.237 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.6-.299-1.486c0-1.39.806-2.428 1.81-2.428.852 0 1.264.64 1.264 1.408 0 .858-.546 2.14-.828 3.33-.236.995.5 1.807 1.48 1.807 1.778 0 3.144-1.874 3.144-4.58 0-2.393-1.72-4.068-4.176-4.068-2.845 0-4.516 2.135-4.516 4.34 0 .859.331 1.781.745 2.281a.3.3 0 0 1 .069.288l-.278 1.133c-.044.183-.145.223-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.525-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.523 0 10-4.477 10-10S17.523 2 12 2z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Navigate */}
          <div>
            <h3 className="footer-heading" style={{color: "#556970",fontFamily: "Fira Code"}}>NAVIGATE</h3>
            <ul className="footer-links-list">
              <li><Link href="/" className="footer-link">Home</Link></li>
              <li><Link href="/services" className="footer-link">Services</Link></li>
              <li><Link href="/partners" className="footer-link">Partners</Link></li>
              <li><Link href="/careers" className="footer-link">Careers</Link></li>
              <li><Link href="/about" className="footer-link">About</Link></li>
            </ul>
          </div>

          {/* Column 3: Explore */}
          <div>
            <h3 className="footer-heading" style={{color: "#556970", fontFamily: "Fira Code"}}>EXPLORE</h3>
            <ul className="footer-links-list">
              <li>
                <button
                  type="button"
                  onClick={onOpenDemo}
                  className="footer-link"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                >
                  Live Demo
                </button>
              </li>
              <li>
                <a
                  href={ACADEMY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-link"
                >
                  Academy <ExternalLink size={12} strokeWidth={2} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal */}
          <div>
            <h3 className="footer-heading" style={{color: "#556970",fontFamily: "Fira Code"}}>LEGAL</h3>
            {visibleLegalLinks.length > 0 ? (
              <ul className="footer-links-list">
                {visibleLegalLinks.map((item) => (
                  <li key={item.slug}>
                    <Link href={item.href} className="footer-link">
                      {item.label} <ExternalLink size={12} strokeWidth={2} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ fontSize: '0.84rem', color: 'var(--text-light)', margin: 0 }}>
                No published policies
              </p>
            )}
          </div>

          {/* Column 5: Technical Inquiries */}
          <div>
            <h3 className="footer-heading" style={{color: "#556970",fontFamily: "Fira Code"}}>TECHNICAL INQUIRIES</h3>
            <div className="footer-contact-list">
              <div className="footer-contact-item">
                <Mail size={16} style={{color: "#556970"}} />
                <a href={`mailto:${settings.contactEmail}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                  {settings.contactEmail}
                </a>
              </div>
              <div className="footer-contact-item">
                <MapPin size={16} style={{color: "#556970"}}/>
                <span>{settings.officeAddress}</span>
              </div>
              <div className="footer-contact-item">
                <Clock size={16} style={{color: "#556970"}}/>
                <div>
                  <div>Operational Hours: {settings.operationalHours}</div>
                  <div style={{ color: 'var(--text-light)', fontSize: '0.8rem', marginTop: '3px' }}>
                    Response Protocol: {settings.responseProtocol}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom-bar">
          <div>
            &copy; 2025 PHOENNIXAI. ALL RIGHTS RESERVED. | ESTABLISHED 2024
          </div>
          <div>
            Registered address: {settings.registeredAddress}
          </div>
        </div>
      </div>
    </footer>
  );
}
