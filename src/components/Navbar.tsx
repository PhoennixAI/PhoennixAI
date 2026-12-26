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
  const isTeams = pathname === '/teams' || pathname === '/team';
  const isPartners = pathname === '/partners' || pathname === '/partnership';
  const isCareers = pathname === '/careers' || pathname === '/career';
  const isAbout = isAboutPage || isTeams || isPartners || isCareers;
  const isBlog = pathname?.startsWith('/blog');
  const isDemoHub = pathname?.startsWith('/demo-hub');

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
              src="/logo-mark.png"
              alt=""
              width={44}
              height={44}
              priority
              className="nav-logo-mark"
            />
            <span className="nav-brand-wordmark">
              Phoenn<span className="nav-brand-accent">ix</span>AI
            </span>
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
                    <div className="hub-card-title">Projects</div>
                    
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
                  href="/teams"
                  className="about-dropdown-item"
                  aria-current={isTeams ? 'page' : undefined}
                >
                  <div className="about-dropdown-title">Teams</div>
                </Link>

                <div className="nav-dropdown-divider" />
                <Link
                  href="/partners"
                  className="about-dropdown-item"
                  aria-current={isPartners ? 'page' : undefined}
                >
                  <div className="about-dropdown-title">Partners</div>
                   
                </Link>

                <div className="nav-dropdown-divider" />

                <Link
                  href="/careers"
                  className="about-dropdown-item"
                  aria-current={isCareers ? 'page' : undefined}
                >
                  <div className="about-dropdown-title">Careers</div>
                  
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
              <Link
                href="/demo-hub"
                className={`nav-link ${isDemoHub ? 'active' : ''}`}
                aria-current={isDemoHub ? 'page' : undefined}
              >
                Demo Hub
              </Link>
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
                href="/teams"
                className={`nav-link mobile-nav-sublink ${isTeams ? 'active' : ''}`}
                aria-current={isTeams ? 'page' : undefined}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>Teams <span className="mobile-nav-inline-note">— Meet our architects &amp; engineers</span></span>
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

            <Link
              href="/demo-hub"
              className={`nav-link mobile-nav-link ${isDemoHub ? 'active' : ''}`}
              aria-current={isDemoHub ? 'page' : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              Demo Hub
            </Link>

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
