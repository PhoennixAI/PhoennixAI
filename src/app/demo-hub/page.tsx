'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ConnectModal from '@/components/ConnectModal';
import VideoModal from '@/components/VideoModal';
import {
  FlaskConical,
  Gamepad2,
  GraduationCap,
  Handshake,
  LayoutGrid,
  LayoutPanelTop,
  Rocket,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  DEFAULT_DEMO_CATALOG_ITEMS,
  DEFAULT_DEMO_SLIDES,
  DEMO_FILTER_TABS,
  type DemoCarouselSlideItem,
  type DemoCatalogItemData,
  type DemoFilterCategory,
} from '@/data/demoHub';

const FILTER_ICONS: Record<DemoFilterCategory, LucideIcon> = {
  'ALL PRODUCTS': LayoutGrid,
  'NEW RELEASES': Rocket,
  TRAINING: GraduationCap,
  GAMING: Gamepad2,
  RESEARCH: FlaskConical,
  PARTNERS: Handshake,
  COMMUNITY: Users,
};

const EMPTY_STATE_CONTENT: Record<
  DemoFilterCategory,
  { image: string; title: string; description: string }
> = {
  'ALL PRODUCTS': {
    image: '/assets/ab9df9da64206c99e6ee2ef7fdecf490ecdd2339.png',
    title: 'No Products Published Yet',
    description:
      'New interactive demos and product releases are being prepared in the lab. Check back soon to explore our latest tools.',
  },
  'NEW RELEASES': {
    image: '/assets/ab9df9da64206c99e6ee2ef7fdecf490ecdd2339.png',
    title: 'Something New Is Cooking in the Lab',
    description:
      'We’re currently fine-tuning and QA-testing our next breakthrough releases. Check back soon to be the first to see them.',
  },
  TRAINING: {
    image: '/assets/fb645e98af6b402952cb0e26c4f49b35beadfc6a.png',
    title: 'Learn to Work with AI',
    description:
      'We’re preparing practical courses, interactive modules, and guided learning paths to help your team get more from AI. Check back soon for our first cohort.',
  },
  GAMING: {
    image: '/assets/1fd3a77d637409317d4ee117f292846dd199b13f.png',
    title: 'Where Art, Gaming, and AI Meet',
    description:
      'We’re currently focused on our core tools, with playable worlds and interactive storytelling experiences on the horizon. Check back soon for our upcoming gaming demos.',
  },
  RESEARCH: {
    image: '/assets/0bba5aed112cf00274fcfa307835a6b1b062cedb.png',
    title: 'Groundbreaking Research on the Way',
    description:
      'Our research team is compiling peer-reviewed studies, AI benchmark models, and deep-tech white papers. Check back soon for our upcoming research publications.',
  },
  PARTNERS: {
    image: '/assets/cb4ae62928d01f32df6fb9214f29bf4d405c6aa4.png',
    title: 'Stronger Together',
    description:
      'We’re building a network of technology and delivery partners. Offerings, collaborative tools, and ecosystem solutions will appear here soon.',
  },
  COMMUNITY: {
    image: '/assets/cb4ae62928d01f32df6fb9214f29bf4d405c6aa4.png',
    title: 'Community Hub Launching Soon',
    description:
      'We’re creating a space for builders, operators, and AI practitioners to share workflows, templates, and live showcases. Check back soon to join the community.',
  },
};

export default function DemoHubPage() {
  const router = useRouter();
  const [slides, setSlides] = useState<DemoCarouselSlideItem[]>(DEFAULT_DEMO_SLIDES);
  const [catalogItems, setCatalogItems] =
    useState<DemoCatalogItemData[]>(DEFAULT_DEMO_CATALOG_ITEMS);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectTopic, setConnectTopic] = useState<string | undefined>(undefined);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);
  const [activeFilter, setActiveFilter] = useState<DemoFilterCategory>('ALL PRODUCTS');

  useEffect(() => {
    fetch('/api/public/content?type=demo-hub')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.slides)) {
          setSlides(data.slides);
          setActiveSlideIndex(0);
        }
        if (Array.isArray(data?.items)) {
          setCatalogItems(data.items);
        }
      })
      .catch(() => {
        // Retain static defaults fallback
      });
  }, []);

  useEffect(() => {
    if (isCarouselPaused || slides.length <= 1) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % slides.length);
    }, 7000);

    return () => window.clearInterval(timer);
  }, [isCarouselPaused, slides.length]);

  const handleOpenConnect = (topic?: string) => {
    setConnectTopic(topic);
    setConnectModalOpen(true);
  };

  const scrollToCatalog = () => {
    document
      .getElementById('demo-hub-catalog')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSlideCta = (slide: DemoCarouselSlideItem) => {
    if (slide.actionType === 'scroll') {
      scrollToCatalog();
      return;
    }
    if (slide.actionType === 'filter-research') {
      setActiveFilter('RESEARCH');
      scrollToCatalog();
      return;
    }
    if (slide.actionType === 'link' && slide.actionTarget) {
      if (slide.actionTarget.startsWith('http://') || slide.actionTarget.startsWith('https://')) {
        window.open(slide.actionTarget, '_blank', 'noopener,noreferrer');
      } else {
        router.push(slide.actionTarget);
      }
      return;
    }
    handleOpenConnect(slide.actionTarget || slide.title);
  };

  const safeSlideIndex = slides.length > 0 ? activeSlideIndex % slides.length : 0;
  const currentSlide = slides[safeSlideIndex];
  const filteredItems =
    activeFilter === 'ALL PRODUCTS'
      ? catalogItems
      : catalogItems.filter((item) => item.categories.includes(activeFilter));
  const emptyState = EMPTY_STATE_CONTENT[activeFilter];

  return (
    <div className="demo-hub-page">
      <Navbar
        onOpenConnect={handleOpenConnect}
        onOpenDemo={() => setVideoModalOpen(true)}
      />

      <main style={{ flex: 1 }}>
        {/* HERO CAROUSEL */}
        {currentSlide && (
          <section className="demo-hub-hero-section" aria-label="Demo Hub Highlights">
            <div className="container">
              <div
                className="demo-carousel-shell"
                onMouseEnter={() => setIsCarouselPaused(true)}
                onMouseLeave={() => setIsCarouselPaused(false)}
                onFocusCapture={() => setIsCarouselPaused(true)}
                onBlurCapture={() => setIsCarouselPaused(false)}
              >
                <div
                  key={currentSlide.id}
                  className={`demo-carousel-slide ${
                    currentSlide.fullBleedArtwork ? 'demo-carousel-slide-bleed' : ''
                  }`}
                >
                  {currentSlide.fullBleedArtwork ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={currentSlide.artworkSrc}
                        alt={currentSlide.artworkAlt}
                        className="demo-carousel-bg-artwork"
                      />
                      <div className="demo-carousel-bleed-scrim" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      {currentSlide.meshBgSrc && (
                        <div
                          className="demo-carousel-mesh-bg"
                          style={{ backgroundImage: `url(${currentSlide.meshBgSrc})` }}
                          aria-hidden="true"
                        />
                      )}
                      {currentSlide.waveBgSrc && (
                        <div
                          className="demo-carousel-wave-bg"
                          style={{ backgroundImage: `url(${currentSlide.waveBgSrc})` }}
                          aria-hidden="true"
                        />
                      )}
                    </>
                  )}

                  <div className="demo-carousel-glass-shell">
                    <div className="demo-carousel-glass-backdrop" aria-hidden="true" />
                    <div className="demo-carousel-text">
                      {currentSlide.eyebrow && (
                        <div className="demo-carousel-eyebrow">{currentSlide.eyebrow}</div>
                      )}
                      <h1 className="demo-carousel-title">{currentSlide.title}</h1>
                      <p className="demo-carousel-desc">{currentSlide.description}</p>
                      <button
                        type="button"
                        className="demo-carousel-cta"
                        onClick={() => handleSlideCta(currentSlide)}
                      >
                        {currentSlide.ctaLabel}
                      </button>
                    </div>
                  </div>

                  {!currentSlide.fullBleedArtwork && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={currentSlide.artworkSrc}
                      alt={currentSlide.artworkAlt}
                      className="demo-carousel-artwork-float"
                    />
                  )}

                  {/* Pagination Dots */}
                  {slides.length > 1 && (
                    <div className="demo-carousel-dots" role="tablist" aria-label="Carousel slides">
                      {slides.map((slide, idx) => {
                        const isCurrent = idx === safeSlideIndex;
                        return (
                          <button
                            key={slide.id}
                            type="button"
                            role="tab"
                            aria-selected={isCurrent}
                            aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                            className={`demo-carousel-dot ${isCurrent ? 'active' : ''}`}
                            onClick={() => setActiveSlideIndex(idx)}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* CATEGORY FILTER STRIP */}
        <section
          id="demo-hub-catalog"
          className="demo-filter-strip"
          aria-label="Filter products by category"
        >
          <div className="container">
            <div className="demo-filter-bar" role="tablist" aria-label="Demo Hub Categories">
              {DEMO_FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab;
                const TabIcon = FILTER_ICONS[tab];
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`demo-filter-pill ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveFilter(tab)}
                  >
                    <TabIcon size={17} strokeWidth={1.85} aria-hidden="true" />
                    <span>{tab}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* PRODUCT CARDS GRID */}
        <section className="demo-catalog-section">
          <div className="container">
            {filteredItems.length === 0 ? (
              <div className="demo-empty-state">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={emptyState.image}
                  alt={emptyState.title}
                  className="demo-empty-illustration"
                />
                <h2 className="demo-empty-title">{emptyState.title}</h2>
                <p className="demo-empty-desc">{emptyState.description}</p>
              </div>
            ) : (
              <div className="demo-cards-grid">
                {filteredItems.map((item) => (
                  <article key={item.id} className="demo-card">
                    <div>
                      <div className="demo-card-preview">
                        {item.badge && (
                          <span
                            className={`demo-card-badge ${
                              item.badgeVariant === 'olive' ? 'badge-olive' : 'badge-muted'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                        {item.imageUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="demo-card-preview-img"
                          />
                        ) : (
                          <LayoutPanelTop
                            size={22}
                            strokeWidth={1.6}
                            className="demo-card-preview-icon"
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      <h2 className="demo-card-title">{item.title}</h2>
                      <p className="demo-card-desc">{item.description}</p>
                    </div>

                    <div className="demo-card-actions">
                      {item.primaryAction.href ? (
                        <Link href={item.primaryAction.href} className="demo-btn-solid">
                          {item.primaryAction.label}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className="demo-btn-solid"
                          onClick={() => handleOpenConnect(item.primaryAction.connectTopic)}
                        >
                          {item.primaryAction.label}
                        </button>
                      )}

                      {item.secondaryAction &&
                        (item.secondaryAction.href ? (
                          <Link href={item.secondaryAction.href} className="demo-btn-outline">
                            {item.secondaryAction.label}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            className="demo-btn-outline"
                            onClick={() =>
                              handleOpenConnect(item.secondaryAction?.connectTopic)
                            }
                          >
                            {item.secondaryAction.label}
                          </button>
                        ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer onOpenDemo={() => setVideoModalOpen(true)} />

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
