'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ChevronDown, Menu, X, ArrowUpRight } from 'lucide-react';

interface NavbarProps {
  onOpenConnect: () => void;
  onOpenDemo: () => void;
}

export default function Navbar({ onOpenConnect, onOpenDemo }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="navbar-wrapper">
      <div className="container">
        <div className="navbar-inner">
          {/* Logo */}
          <a href="#" className="nav-logo-link" aria-label="PhoennixAI Home">
            <Image
              src="/logo.png"
              alt="PhoennixAI Logo"
              width={160}
              height={58}
              priority
              style={{ objectFit: 'contain', height: '42px', width: 'auto' }}
            />
          </a>

          {/* Desktop Nav Links */}
          <nav className="nav-links" aria-label="Main Navigation">
            <div className="nav-item">
              <a href="#hero" className="nav-link active">
                Home
              </a>
            </div>

            <div className="nav-item">
              <a href="#capabilities" className="nav-link">
                Services <ChevronDown size={14} style={{ marginTop: '2px' }} />
              </a>
              <div className="nav-dropdown">
                <a href="#capabilities" className="nav-dropdown-item">
                  <strong>AI Transformation Strategy</strong>
                  <div style={{ fontSize: '0.78rem', color: '#6e7578', marginTop: '2px' }}>
                    Enterprise roadmaps & feasibility
                  </div>
                </a>
                <a href="#capabilities" className="nav-dropdown-item">
                  <strong>Intelligent Workflows</strong>
                  <div style={{ fontSize: '0.78rem', color: '#6e7578', marginTop: '2px' }}>
                    Autonomous agent logic loops
                  </div>
                </a>
                <a href="#capabilities" className="nav-dropdown-item">
                  <strong>Custom LLM Systems</strong>
                  <div style={{ fontSize: '0.78rem', color: '#6e7578', marginTop: '2px' }}>
                    Fine-tuned private VPC models
                  </div>
                </a>
                <a href="#capabilities" className="nav-dropdown-item">
                  <strong>Rigorous Data Intelligence</strong>
                  <div style={{ fontSize: '0.78rem', color: '#6e7578', marginTop: '2px' }}>
                    Deterministic vector analytics
                  </div>
                </a>
              </div>
            </div>

            <div className="nav-item">
              <a href="#protocol" className="nav-link">
                About <ChevronDown size={14} style={{ marginTop: '2px' }} />
              </a>
              <div className="nav-dropdown">
                <a href="#protocol" className="nav-dropdown-item">
                  <strong>Integration Protocol</strong>
                  <div style={{ fontSize: '0.78rem', color: '#6e7578', marginTop: '2px' }}>
                    4-phase deployment framework
                  </div>
                </a>
                <a href="#control-hud" className="nav-dropdown-item">
                  <strong>Operational Mesh</strong>
                  <div style={{ fontSize: '0.78rem', color: '#6e7578', marginTop: '2px' }}>
                    Global node telemetry & monitoring
                  </div>
                </a>
              </div>
            </div>

            <div className="nav-item">
              <a href="#blog" className="nav-link">
                Blog
              </a>
            </div>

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
              onClick={onOpenConnect}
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
              gap: '12px',
            }}
          >
            <a href="#hero" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
              Home
            </a>
            <a href="#capabilities" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
              Services
            </a>
            <a href="#protocol" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
              About
            </a>
            <a href="#blog" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
              Blog
            </a>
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
