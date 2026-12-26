'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ConnectModal from '@/components/ConnectModal';
import VideoModal from '@/components/VideoModal';
import SafeRichContent from '@/components/SafeRichContent';
import { ArrowRight, ExternalLink, X, Check } from 'lucide-react';

type FilterCategory = 'ALL' | 'STRATEGY' | 'USE CASES' | 'TECHNICAL';

interface BlogArticle {
  id: string;
  featured?: boolean;
  categoryLabel: string;
  filterKey: Exclude<FilterCategory, 'ALL'>;
  readTime: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  image: string;
  imagePosition?: string;
  sections: { heading: string; body: string }[];
}

const FEATURED_ARTICLE: BlogArticle = {
  id: 'invisible-cost-manual-workflows',
  featured: true,
  categoryLabel: 'ENTERPRISE AI STRATEGY',
  filterKey: 'STRATEGY',
  readTime: '9 min read',
  title:
    'The Invisible Cost of Manual Workflows: How much is a disjointed SaaS stack costing your enterprise?',
  excerpt:
    'Most enterprise organizations are leaking capital without realizing it and it never shows up as a single line item on the balance sheet.',
  author: 'PHOENNIXAI TEAM',
  date: '3 Sept, 2026',
  image: '/deebe988389530890b26e194296bfa9a865cec79.png',
  imagePosition: 'center 76%',
  sections: [
    {
      heading: 'Why SaaS Sprawl Masks True Operational Overhead',
      body: 'Every disconnected CRM, spreadsheet tracker, billing ledger, and chat channel forces high-value staff to act as human middleware. Across mid-market and enterprise teams, re-keying records, chasing approvals, and reconciling version drift routinely consumes 18% to 30% of weekly operational capacity—yet never appears on a software invoice.',
    },
    {
      heading: 'Quantifying the Hidden Tax',
      body: 'Start by auditing three metrics across your top five recurring workflows: total human touch-time per transaction, average error-rework rate, and latency between trigger and completion. Multiplying those figures by loaded team cost almost always reveals six-to-seven-figure annual leakage.',
    },
    {
      heading: 'Moving to a Unified, Deterministic Pipeline',
      body: 'Rather than ripping out core systems, modern AI orchestration layers sit cleanly on top of your existing stack—ingesting events, enforcing deterministic validation rules, and escalating only genuine exceptions to human reviewers.',
    },
  ],
};

const GRID_ARTICLES: BlogArticle[] = [
  {
    id: 'building-vs-licensing-white-label-ai',
    categoryLabel: 'ENTERPRISE AI STRATEGY',
    filterKey: 'STRATEGY',
    readTime: '9 min read',
    title:
      'Building vs. Licensing: Why Forward-Thinking Agencies Are Moving to White-Label AI Infrastructure',
    excerpt:
      'The biggest mistake a growing agency or scaling enterprise can make is falling into the “Build from Scratch”',
    author: 'PHOENNIXAI TEAM',
    date: '3 Sept, 2026',
    image: '/602ec486ec4ca68b87a70af91a0b1fa3f653a4a4.png',
    sections: [
      {
        heading: 'The Build-from-Scratch Trap',
        body: 'Engineering bespoke authentication, observability, webhook retries, billing hooks, and guardrail layers from scratch burns months of runway before a single customer workflow ever ships. Meanwhile, maintenance overhead compounds with every client deployment.',
      },
      {
        heading: 'The Economics of White-Label Core Infrastructure',
        body: 'Licensing battle-tested, white-label automation cores lets technical teams preserve 100% brand ownership and source-level customizability while cutting time-to-production from quarters down to weeks.',
      },
      {
        heading: 'Where to Build Custom vs. Where to License',
        body: 'Reserve custom engineering for domain-specific logic, proprietary datasets, and UX differentiation. License repeatable infrastructure primitives—ingestion pipelines, SLA ticketing cores, and payment/KYC orchestration—so your engineers stay focused on client value.',
      },
    ],
  },
  {
    id: '3-step-operations-audit',
    categoryLabel: 'INDUSTRY TREND AND USE CASE',
    filterKey: 'USE CASES',
    readTime: '9 min read',
    title:
      "The 3-Step Operations Audit: Mapping Your Team's Internal Bottlenecks Before You Automate",
    excerpt:
      "You cannot automate a process that you do not understand. Map it first, here's the framework we use",
    author: 'PHOENNIXAI TEAM',
    date: '3 Sept, 2026',
    image: '/357f32302b6a7244c3eb0dd9704146940e0a1c26.png',
    sections: [
      {
        heading: 'Step 1: Trace Data Flows Across Departments',
        body: 'Before writing a single prompt or webhook, map how requests move across HR, Finance, Sales, and Support. Mark every handoff where data switches tools, waits in an inbox, or requires manual copy-pasting.',
      },
      {
        heading: 'Step 2: Isolate High-Frequency Blockages',
        body: 'Rank every bottleneck by volume, error impact, and rule determinism. Automating a brittle, low-volume edge case rarely pays back; automating high-frequency triage, invoicing, or onboarding loops unlocks immediate ROI.',
      },
      {
        heading: 'Step 3: Define Guardrails & Ownership Before Build',
        body: 'Establish clear failure modes, human-in-the-loop escalation thresholds, and an operational owner for each automated loop. Only once the blueprint is verified should engineering begin.',
      },
    ],
  },
];

const RESOURCE_GUIDES = [
  {
    id: 'discovery-guide',
    title: 'Before you commission an AI solution',
    description:
      'Five questions about the use case, users, data, constraints, and success criteria.',
    ctaLabel: 'VIEW DISCOVERY GUIDE',
    external: false,
    points: [
      '1. Use Case Precision — Which specific operational bottleneck are we eliminating, and what is its current weekly cost?',
      '2. Target Users — Who interacts with the system daily, and how does it fit inside tools they already trust?',
      '3. Data Readiness — Where does source-of-truth data live, how clean is it, and what access controls apply?',
      '4. Operational Constraints — What latency, compliance, privacy, and VPC residency boundaries are non-negotiable?',
      '5. Success Criteria — Which measurable KPIs (hours saved, accuracy threshold, SLA cut) define production success?',
    ],
  },
  {
    id: 'evaluation-checklist',
    title: 'AI evaluation checklist',
    description:
      'Review quality, failure handling, oversight, and operational ownership before expanding a pilot.',
    ctaLabel: 'VIEW CHECKLIST',
    external: false,
    points: [
      'Golden evaluation dataset covering happy paths, malformed inputs, and adversarial edge cases',
      'Deterministic fallback and human escalation routing whenever confidence drops below threshold',
      'End-to-end observability: latency tracking, token/compute cost attribution, and immutable audit logs',
      'Zero-leakage PII redaction and role-based access enforcement across every connected API',
      'Named internal owner and post-launch tuning cadence before scaling across departments',
    ],
  },
  {
    id: 'academy',
    title: 'PhoennixAI Academy',
    description: 'Structured learning lives on our standalone Academy website.',
    ctaLabel: 'VISIT THE ACADEMY',
    external: true,
    points: [],
  },
];

const FILTER_TABS: FilterCategory[] = ['ALL', 'STRATEGY', 'USE CASES', 'TECHNICAL'];

export default function BlogPage() {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectTopic, setConnectTopic] = useState<string | undefined>(undefined);

  const [activeFilter, setActiveFilter] = useState<FilterCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // CMS Hydration with static fallback
  const [featuredArticle, setFeaturedArticle] = useState<BlogArticle>(FEATURED_ARTICLE);
  const [gridArticles, setGridArticles] = useState<BlogArticle[]>(GRID_ARTICLES);

  // Newsletter state
  const [subscriberEmail, setSubscriberEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [subscribeError, setSubscribeError] = useState('');

  // Reader modal state
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);
  const [activeGuide, setActiveGuide] = useState<(typeof RESOURCE_GUIDES)[number] | null>(null);

  useEffect(() => {
    fetch('/api/public/content?type=posts')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.items) && data.items.length > 0) {
          const all: BlogArticle[] = data.items;
          const feat = all.find((a) => a.featured) || all[0];
          const rest = all.filter((a) => a.id !== feat.id);
          setFeaturedArticle(feat);
          setGridArticles(rest);
        }
      })
      .catch(() => {
        // Retain static articles fallback
      });
  }, []);

  const handleOpenConnect = (topic?: string) => {
    setConnectTopic(topic);
    setConnectModalOpen(true);
  };

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return gridArticles.filter((article) => {
      const matchesFilter =
        activeFilter === 'ALL' || article.filterKey === activeFilter;
      const matchesSearch =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.categoryLabel.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchQuery, gridArticles]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subscriberEmail.trim()) return;
    setSubscribeError('');
    setSubscribing(true);
    try {
      const res = await fetch('/api/public/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'NEWSLETTER',
          sourcePage: '/blog',
          email: subscriberEmail.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubscribeError(data.error || 'Could not subscribe right now.');
        return;
      }
      setIsSubscribed(true);
      setSubscriberEmail('');
    } catch {
      setSubscribeError('Network error while subscribing.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="blog-page-wrapper">
      {/* Top Navbar */}
      <Navbar
        onOpenConnect={handleOpenConnect}
        onOpenDemo={() => setVideoModalOpen(true)}
      />

      <main>
        {/* SECTION 1: Hero & Featured Article (Attachment 1) */}
        <section className="blog-hero-section">
          <div className="container">
            <div data-aos="fade-up" data-aos-duration="600">
              <h1 className="blog-hero-title">ENTERPRISE AI, EXAMINED IN PRACTICE</h1>
              <p className="blog-hero-subtitle">
                Pragmatic insights on AI architecture, operating costs, and governance. Built for
                the leaders who design, deploy, and manage the systems.
              </p>
            </div>

            {/* Featured Article Card */}
            <article
              className="blog-featured-card"
              data-aos="fade-up"
              data-aos-duration="700"
              data-aos-delay="100"
              onClick={() => setActiveArticle(featuredArticle)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveArticle(featuredArticle);
                }
              }}
            >
              <div className="blog-featured-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={featuredArticle.image}
                  alt={featuredArticle.title}
                  className="blog-featured-img"
                  style={{ objectPosition: featuredArticle.imagePosition }}
                />
              </div>

              <div className="blog-featured-content">
                <div className="blog-meta-row">
                  <span className="blog-category-pill">
                    <span className="dot" />
                    {featuredArticle.categoryLabel}
                  </span>
                  <span className="blog-read-time">{featuredArticle.readTime}</span>
                </div>

                <h2 className="blog-featured-title">{featuredArticle.title}</h2>
                <p className="blog-featured-excerpt">{featuredArticle.excerpt}</p>

                <div className="blog-author-row">
                  <span className="blog-author-badge" aria-hidden="true">
                    <span className="blog-author-dot" />
                  </span>
                  <span>
                    {featuredArticle.author} &nbsp;•&nbsp; {featuredArticle.date}
                  </span>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* SECTION 2: Filters, Search & Articles Grid (Attachment 2) */}
        <section className="blog-grid-section">
          <div className="container">
            {/* Category Filter Pills */}
            <div className="blog-filter-row" role="tablist" aria-label="Filter articles">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === tab}
                  className={`blog-filter-pill ${activeFilter === tab ? 'active' : ''}`}
                  onClick={() => setActiveFilter(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="blog-search-wrap">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Articles ..."
                className="blog-search-input"
                aria-label="Search articles"
              />
            </div>

            {/* Articles Grid */}
            {filteredArticles.length > 0 ? (
              <div className="blog-articles-grid">
                {filteredArticles.map((article, idx) => (
                  <article
                    key={article.id}
                    className="blog-article-card"
                    data-aos="fade-up"
                    data-aos-duration="600"
                    data-aos-delay={idx * 90}
                    onClick={() => setActiveArticle(article)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveArticle(article);
                      }
                    }}
                  >
                    <div className="blog-card-media">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={article.image}
                        alt={article.title}
                        className="blog-card-img"
                      />
                    </div>

                    <div className="blog-card-body">
                      <div>
                        <div className="blog-meta-row">
                          <span className="blog-category-pill">
                            <span className="dot" />
                            {article.categoryLabel}
                          </span>
                          <span className="blog-read-time">{article.readTime}</span>
                        </div>

                        <h3 className="blog-card-title">{article.title}</h3>
                        <p className="blog-card-excerpt">
                          {article.excerpt}{' '}
                          <span className="blog-see-more">... see more</span>
                        </p>
                      </div>

                      <div className="blog-author-row">
                        <span className="blog-author-badge" aria-hidden="true">
                          <span className="blog-author-dot" />
                        </span>
                        <span>
                          {article.author} &nbsp;•&nbsp; {article.date}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="blog-empty-state">
                <p>No articles match your current filter or search query.</p>
                <button
                  type="button"
                  className="blog-reset-btn"
                  onClick={() => {
                    setActiveFilter('ALL');
                    setSearchQuery('');
                  }}
                >
                  SHOW ALL ARTICLES
                </button>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 3: Stay Ahead Newsletter Banner (Attachment 3 Top) */}
        <section className="blog-newsletter-section">
          <div className="container">
            <div
              className="partner-cta-card blog-newsletter-card"
              data-aos="fade-up"
              data-aos-duration="700"
            >
              <div className="partner-cta-content">
                <div className="partners-pill-badge about-academy-pill">
                  <span className="dot" />
                  STAY AHEAD
                </div>
                <h2 className="partner-cta-title">Get new articles before anyone else</h2>
                <p className="partner-cta-subtitle">
                  One email when we publish. No noise, no drip campaigns.
                </p>

                {isSubscribed ? (
                  <div className="blog-subscribed-msg">
                    <Check size={16} />
                    <span>
                      You&apos;re subscribed — we&apos;ll send one email when the next article
                      publishes.
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="blog-subscribe-form">
                    <input
                      type="email"
                      required
                      value={subscriberEmail}
                      onChange={(e) => setSubscriberEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="blog-subscribe-input"
                      aria-label="Work email address"
                    />
                    <button type="submit" disabled={subscribing} className="blog-subscribe-btn">
                      {subscribing ? 'Subscribing...' : 'Subscribe'}
                    </button>
                  </form>
                )}
                {subscribeError && (
                  <p style={{ color: '#ffb4a9', fontSize: '0.84rem', marginTop: '8px' }}>
                    {subscribeError}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Guides & Resources — Practical Starting Points (Attachment 3 Bottom) */}
        <section className="blog-guides-section">
          <div className="container">
            <div data-aos="fade-up" data-aos-duration="600">
              <div className="partners-pill-badge">
                <span className="dot" />
                GUIDES &amp; RESOURCES
              </div>
              <h2 className="blog-guides-title">Practical starting points</h2>
            </div>

            <div className="blog-guides-grid">
              {RESOURCE_GUIDES.map((guide, idx) => (
                <div
                  key={guide.id}
                  className="blog-guide-card"
                  data-aos="fade-up"
                  data-aos-duration="600"
                  data-aos-delay={idx * 80}
                >
                  <div>
                    <h3 className="blog-guide-card-title">{guide.title}</h3>
                    <p className="blog-guide-card-desc">{guide.description}</p>
                  </div>

                  <button
                    type="button"
                    className={`blog-guide-link ${guide.external ? 'underlined' : ''}`}
                    onClick={() => {
                      if (guide.external) {
                        handleOpenConnect('PhoennixAI Academy');
                      } else {
                        setActiveGuide(guide);
                      }
                    }}
                  >
                    <span>{guide.ctaLabel}</span>
                    {guide.external ? (
                      <ExternalLink size={12} strokeWidth={2} />
                    ) : (
                      <ArrowRight size={13} strokeWidth={2} />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer onOpenDemo={() => setVideoModalOpen(true)} />

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="modal-overlay"
          onClick={() => setActiveArticle(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="blog-reader-title"
        >
          <div
            className="modal-content blog-reader-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="whitelabel-close-btn"
              onClick={() => setActiveArticle(null)}
              aria-label="Close article"
            >
              <X size={16} />
            </button>

            <div className="blog-reader-hero">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeArticle.image}
                alt={activeArticle.title}
                className="blog-reader-img"
                style={{ objectPosition: activeArticle.imagePosition ?? 'center' }}
              />
            </div>

            <div className="blog-reader-body">
              <div className="blog-meta-row">
                <span className="blog-category-pill">
                  <span className="dot" />
                  {activeArticle.categoryLabel}
                </span>
                <span className="blog-read-time">{activeArticle.readTime}</span>
              </div>

              <h2 id="blog-reader-title" className="blog-reader-title">
                {activeArticle.title}
              </h2>

              <div className="blog-author-row" style={{ marginBottom: '24px' }}>
                <span className="blog-author-badge" aria-hidden="true">
                  <span className="blog-author-dot" />
                </span>
                <span>
                  {activeArticle.author} &nbsp;•&nbsp; {activeArticle.date}
                </span>
              </div>

              <div className="blog-reader-sections">
                {activeArticle.sections.map((sec) => (
                  <div key={sec.heading}>
                    <h3 className="blog-reader-sec-heading">{sec.heading}</h3>
                    <SafeRichContent html={sec.body} className="blog-reader-sec-text" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Practical Guide / Checklist Modal */}
      {activeGuide && (
        <div
          className="modal-overlay"
          onClick={() => setActiveGuide(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="blog-guide-modal-title"
        >
          <div
            className="modal-content whitelabel-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="whitelabel-close-btn"
              onClick={() => setActiveGuide(null)}
              aria-label="Close guide"
            >
              <X size={16} />
            </button>

            <div className="whitelabel-modal-inner">
              <div className="whitelabel-eyebrow">GUIDES &amp; RESOURCES</div>
              <h2 id="blog-guide-modal-title" className="whitelabel-title">
                {activeGuide.title}
              </h2>
              <p className="whitelabel-desc">{activeGuide.description}</p>

              <ul className="blog-guide-modal-list">
                {activeGuide.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>

              <button
                type="button"
                className="whitelabel-submit-btn"
                onClick={() => {
                  const title = activeGuide.title;
                  setActiveGuide(null);
                  handleOpenConnect(title);
                }}
              >
                DISCUSS WITH OUR ARCHITECTS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Modals */}
      <VideoModal
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
      />

      <ConnectModal
        isOpen={connectModalOpen}
        initialTopic={connectTopic}
        onClose={() => {
          setConnectModalOpen(false);
          setConnectTopic(undefined);
        }}
      />
    </div>
  );
}

