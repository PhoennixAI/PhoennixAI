'use client';

import React from 'react';
import Image from 'next/image';
import {
  Mail,
  MapPin,
  Clock,
  ArrowUpRight,
} from 'lucide-react';

interface FooterProps {
  onOpenDemo: () => void;
}

export default function Footer({ onOpenDemo }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top-grid">
          {/* Column 1: Brand & Description */}
          <div className="footer-brand-col">
            <a href="#" aria-label="PhoennixAI Home">
              <Image
                src="/logo.png"
                alt="PhoennixAI"
                width={150}
                height={54}
                style={{ objectFit: 'contain', height: '38px', width: 'auto' }}
              />
            </a>

            <p className="footer-desc">
              We create AI powered operating systems for modern businesses. Automating workflow, enhancing customer support and turning data into decisions.
            </p>

            <div className="footer-socials" aria-label="Social Profiles">
              {/* Instagram */}
              <a href="#" className="footer-social-icon" aria-label="Instagram">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
                </svg>
              </a>
              {/* LinkedIn */}
              <a href="#" className="footer-social-icon" aria-label="LinkedIn">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                  <rect width="4" height="12" x="2" y="9"/>
                  <circle cx="4" cy="4" r="2"/>
                </svg>
              </a>
              {/* Facebook */}
              <a href="#" className="footer-social-icon" aria-label="Facebook">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                </svg>
              </a>
              {/* X / Twitter */}
              <a href="#" className="footer-social-icon" aria-label="X Twitter">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Navigate */}
          <div>
            <h3 className="footer-heading">NAVIGATE</h3>
            <ul className="footer-links-list">
              <li><a href="#hero" className="footer-link">Home</a></li>
              <li><a href="#capabilities" className="footer-link">Services</a></li>
              <li><a href="#protocol" className="footer-link">Partners</a></li>
              <li><a href="#careers" className="footer-link">Careers</a></li>
              <li><a href="#protocol" className="footer-link">About</a></li>
            </ul>
          </div>

          {/* Column 3: Explore */}
          <div>
            <h3 className="footer-heading">EXPLORE</h3>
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
                <a href="#academy" className="footer-link">
                  Academy <ArrowUpRight size={13} />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal */}
          <div>
            <h3 className="footer-heading">LEGAL</h3>
            <ul className="footer-links-list">
              <li>
                <a href="#terms" className="footer-link">
                  Terms &amp; Conditions <ArrowUpRight size={13} />
                </a>
              </li>
              <li>
                <a href="#privacy" className="footer-link">
                  Privacy Policy <ArrowUpRight size={13} />
                </a>
              </li>
              <li>
                <a href="#cookies" className="footer-link">
                  Cookie Policy <ArrowUpRight size={13} />
                </a>
              </li>
              <li>
                <a href="#eula" className="footer-link">
                  EULA <ArrowUpRight size={13} />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 5: Technical Inquiries */}
          <div>
            <h3 className="footer-heading">TECHNICAL INQUIRIES</h3>
            <div className="footer-contact-list">
              <div className="footer-contact-item">
                <Mail size={16} />
                <a href="mailto:info@phoennixai.com" style={{ color: 'inherit', textDecoration: 'none' }}>
                  info@phoennixai.com
                </a>
              </div>
              <div className="footer-contact-item">
                <MapPin size={16} />
                <span>58 Peregrine Road, Essex, IG6 3SZ</span>
              </div>
              <div className="footer-contact-item">
                <Clock size={16} />
                <div>
                  <div>Operational Hours: 08:00 – 18:00 UK Time</div>
                  <div style={{ color: 'var(--text-light)', fontSize: '0.8rem', marginTop: '3px' }}>
                    Response Protocol: Within 48 standard hours.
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
            Registered address: 58 Peregrine Road, Ilford, England, IG6 3SZ
          </div>
        </div>
      </div>
    </footer>
  );
}
