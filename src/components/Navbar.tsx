'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, X, Folder } from 'lucide-react';

interface NavbarProps {
  onOpenConnect: (intent?: string) => void;
  onOpenDemo: () => void;
}

export default function Navbar({ onOpenConnect, onOpenDemo }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const isHome = pathname === '/';
  const isServices = pathname === '/services';
  const isSolutionsHub = pathname?.startsWith('/solutions-hub');
  const isServicesSection = isServices || isSolutionsHub;
  const isAboutPage = pathname === '/about' || pathname === '/about-us';
  const isPartners = pathname === '/partners' || pathname === '/partnership';
  const isCareers = pathname === '/careers' || pathname === '/career';
  const isAbout = isAboutPage || isPartners || isCareers;
  const isBlog = pathname?.startsWith('/blog');

  return (
    <header className="navbar-wrapper">
      <div className="container">
        <div className="navbar-inner">
          {/* Logo */}
          <Link href="/" className="nav-logo-link" aria-label="PhoennixAI Home">
            <Image
              src="/logo.png"
              alt="PhoennixAI Logo"
              width={160}
              height={58}
              priority
              style={{ objectFit: 'contain', height: '42px', width: 'auto' }}
            />
          </Link>

          {/* Desktop Nav Links */}
          <nav className="nav-links" aria-label="Main Navigation">
            {/* Home */}
            <div className="nav-item">
              <Link href="/" className={`nav-link ${isHome ? 'active' : ''}`}>
                Home
              </Link>
            </div>

            {/* Services (click -> /services, hover -> Solutions Hub -> /solutions-hub) */}
            <div className="nav-item nav-item-services">
              <Link
                href="/services"
                className={`nav-link nav-link-services ${isServicesSection ? 'active' : ''}`}
              >
                Services <ChevronDown size={14} className="nav-chevron" style={{ marginTop: '2px' }} />
              </Link>
              <div className="nav-dropdown-hub">
                <Link href="/solutions-hub" className="hub-card-link">
                  <div className="hub-card-icon">
                    <Folder size={26} strokeWidth={1.5} />
                  </div>
                  <div className="hub-card-body">
                    <div className="hub-card-title">Solutions Hub</div>
                    <p className="hub-card-desc">
                      Explore real code, deployed architectures, and client case studies.
                    </p>
                  </div>
                </Link>
              </div>
            </div>

            {/* About (click -> /about, hover -> Partners & Careers dropdown) */}
            <div className="nav-item nav-item-about">
              <Link
                href="/about"
                className={`nav-link nav-link-about ${isAbout ? 'active' : ''}`}
              >
                About <ChevronDown size={14} className="nav-chevron" style={{ marginTop: '2px' }} />
              </Link>
              <div className="nav-dropdown-about">
                <Link
                  href="/partners"
                  className="about-dropdown-item"
                >
                  <div className="about-dropdown-title">Partners</div>
                  <div className="about-dropdown-sub">
                    Programmes and current partners
                  </div>
                </Link>

                <div className="nav-dropdown-divider" />

                <Link
                  href="/careers"
                  className="about-dropdown-item"
                >
                  <div className="about-dropdown-title">Careers</div>
                  <div className="about-dropdown-sub">
                    Open roles and how we work
                  </div>
                </Link>
              </div>
            </div>

            {/* Blog */}
            <div className="nav-item">
              <Link href="/blog" className={`nav-link ${isBlog ? 'active' : ''}`}>
                Blog
              </Link>
            </div>

            {/* Live Demo */}
            <div className="nav-item">
              <button
                type="button"
                onClick={onOpenDemo}
                className="nav-link"
                style={{ background: 'none', border: 'none', cursor: 'pointer', font: 'inherit' }}
              >
                Live Demo
              </button>
            </div>
          </nav>

          {/* Right CTA */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              onClick={() => onOpenConnect()}
              className="btn-primary"
              style={{ padding: '9px 20px', fontSize: '0.88rem' }}
            >
              Let&apos;s Connect
            </button>

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="mobile-toggle"
              aria-label="Toggle Menu"
              style={{
                display: 'none',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--dark-slate)',
              }}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div
            style={{
              padding: '16px 0',
              borderTop: '1px solid rgba(61,68,71,0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <Link
              href="/"
              className={`nav-link ${isHome ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Link
                href="/services"
                className={`nav-link ${isServices ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Services
              </Link>
              <div style={{ paddingLeft: '10px' }}>
                <Link
                  href="/solutions-hub"
                  className={`nav-link ${isSolutionsHub ? 'active' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.92rem' }}
                >
                  <Folder size={16} />
                  <span>Solutions Hub</span>
                </Link>
                <div style={{ paddingLeft: '24px', fontSize: '0.8rem', color: '#6e7578', marginTop: '2px' }}>
                  Explore real code, deployed architectures, and client case studies.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '4px' }}>
              <Link
                href="/about"
                className={`nav-link ${isAboutPage ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </Link>
              <Link
                href="/partners"
                className={`nav-link ${isPartners ? 'active' : ''}`}
                style={{ paddingLeft: '10px', fontSize: '0.92rem' }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Partners <span style={{ fontSize: '0.8rem', color: '#6e7578' }}>— Programmes & current partners</span>
              </Link>
              <Link
                href="/careers"
                className={`nav-link ${isCareers ? 'active' : ''}`}
                style={{ paddingLeft: '10px', fontSize: '0.92rem' }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Careers <span style={{ fontSize: '0.8rem', color: '#6e7578' }}>— Open roles & how we work</span>
              </Link>
            </div>

            <Link
              href="/blog"
              className={`nav-link ${isBlog ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Blog
            </Link>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenDemo();
              }}
              className="nav-link"
              style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
            >
              Live Demo
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
