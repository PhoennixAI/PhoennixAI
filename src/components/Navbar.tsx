'use client';

import React, { useEffect, useState } from 'react';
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

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    const mql = window.matchMedia('(min-width: 769px)');
    const handleViewportChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    mql.addEventListener('change', handleViewportChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      mql.removeEventListener('change', handleViewportChange);
    };
  }, [mobileMenuOpen]);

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
              <Link
                href="/"
                className={`nav-link ${isHome ? 'active' : ''}`}
                aria-current={isHome ? 'page' : undefined}
              >
                Home
              </Link>
            </div>

            {/* Services (click -> /services, hover -> Solutions Hub -> /solutions-hub) */}
            <div className="nav-item nav-item-services">
              <Link
                href="/services"
                className={`nav-link nav-link-services ${isServicesSection ? 'active' : ''}`}
                aria-current={isServices ? 'page' : undefined}
              >
                Services <ChevronDown size={14} className="nav-chevron" aria-hidden="true" style={{ marginTop: '2px' }} />
              </Link>
              <div className="nav-dropdown-hub">
                <Link
                  href="/solutions-hub"
                  className="hub-card-link"
                  aria-current={isSolutionsHub ? 'page' : undefined}
                >
                  <div className="hub-card-icon" aria-hidden="true">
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
                aria-current={isAboutPage ? 'page' : undefined}
              >
                About <ChevronDown size={14} className="nav-chevron" aria-hidden="true" style={{ marginTop: '2px' }} />
              </Link>
              <div className="nav-dropdown-about">
                <Link
                  href="/partners"
                  className="about-dropdown-item"
                  aria-current={isPartners ? 'page' : undefined}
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
                  aria-current={isCareers ? 'page' : undefined}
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
              <Link
                href="/blog"
                className={`nav-link ${isBlog ? 'active' : ''}`}
                aria-current={isBlog ? 'page' : undefined}
              >
                Blog
              </Link>
            </div>

            {/* Demo Hub */}
            <div className="nav-item">
              <button
                type="button"
                onClick={onOpenDemo}
                className="nav-link"
                style={{ background: 'none', border: 'none', cursor: 'pointer', font: 'inherit' }}
              >
                Demo Hub
              </button>
            </div>
          </nav>

          {/* Right CTA & Mobile Menu Toggle */}
          <div className="nav-right-actions">
            <button
              type="button"
              onClick={() => onOpenConnect()}
              className="btn-primary nav-connect-desktop"
              style={{ padding: '9px 20px', fontSize: '0.88rem' }}
            >
              Let&apos;s Connect
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="mobile-toggle"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="public-mobile-menu"
            >
              {mobileMenuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <nav
            id="public-mobile-menu"
            className="mobile-nav-menu"
            aria-label="Mobile Navigation"
          >
            <Link
              href="/"
              className={`nav-link mobile-nav-link ${isHome ? 'active' : ''}`}
              aria-current={isHome ? 'page' : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>

            <div className="mobile-nav-group">
              <Link
                href="/services"
                className={`nav-link mobile-nav-link ${isServices ? 'active' : ''}`}
                aria-current={isServices ? 'page' : undefined}
                onClick={() => setMobileMenuOpen(false)}
              >
                Services
              </Link>
              <div className="mobile-nav-subgroup">
                <Link
                  href="/solutions-hub"
                  className={`nav-link mobile-nav-sublink ${isSolutionsHub ? 'active' : ''}`}
                  aria-current={isSolutionsHub ? 'page' : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Folder size={16} aria-hidden="true" />
                  <span>Solutions Hub</span>
                </Link>
                <div className="mobile-nav-subdesc">
                  Explore real code, deployed architectures, and client case studies.
                </div>
              </div>
            </div>

            <div className="mobile-nav-group">
              <Link
                href="/about"
                className={`nav-link mobile-nav-link ${isAboutPage ? 'active' : ''}`}
                aria-current={isAboutPage ? 'page' : undefined}
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </Link>
              <Link
                href="/partners"
                className={`nav-link mobile-nav-sublink ${isPartners ? 'active' : ''}`}
                aria-current={isPartners ? 'page' : undefined}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>Partners <span className="mobile-nav-inline-note">— Programmes &amp; current partners</span></span>
              </Link>
              <Link
                href="/careers"
                className={`nav-link mobile-nav-sublink ${isCareers ? 'active' : ''}`}
                aria-current={isCareers ? 'page' : undefined}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>Careers <span className="mobile-nav-inline-note">— Open roles &amp; how we work</span></span>
              </Link>
            </div>

            <Link
              href="/blog"
              className={`nav-link mobile-nav-link ${isBlog ? 'active' : ''}`}
              aria-current={isBlog ? 'page' : undefined}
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
              className="nav-link mobile-nav-link mobile-nav-btn-link"
            >
              Demo Hub
            </button>

            <div className="mobile-nav-cta-wrap">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenConnect();
                }}
                className="btn-primary mobile-nav-connect-btn"
              >
                Let&apos;s Connect
              </button>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
