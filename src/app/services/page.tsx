'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BookingModal from '@/components/BookingModal';
import ConnectModal from '@/components/ConnectModal';
import VideoModal from '@/components/VideoModal';
import {
  Users,
  Landmark,
  GraduationCap,
  User,
  AlertTriangle,
  Compass,
  ArrowRight,
  Calendar,
  Check,
  Zap,
  X,
  Plus,
  Clock,
} from 'lucide-react';

const FAQS = [
  {
    question: 'How do your introductory and discovery calls work?',
    answer:
      "We make getting started simple. First, you'll book a brief, complimentary 15-minute Intro Call (a simple vibe check) to see if we're a good fit. If there's a match, we move to a 30-minute Discovery Session to walk through your current software stack, operational bottlenecks, and scaling goals.",
  },
  {
    question: 'What do I need to prepare beforehand?',
    answer:
      'Nothing formal. It helps to have a rough mental list of the software tools you use today (CRM, ERP, databases) and a clear idea of which daily workflows feel the slowest, most repetitive, or most error-prone. The more concrete details you can share about your day-to-day friction, the faster we can map out a solution.',
  },
  {
    question: 'How is pricing decided?',
    answer:
      'Pricing is based entirely on the number of internal systems involved, integration complexity, and transaction volume. During our free Discovery Session, we will provide a clear, estimated pricing range. If you choose to move forward, an exact, fixed-fee quote is finalized once your full custom technical architecture blueprint is mapped out.',
  },
  {
    question: 'Do you work with our existing tools, or replace them?',
    answer:
      'We integrate directly with what you already run; including your CRM, ERP, legacy databases, and third-party APIs. We design custom, autonomous AI workflows that sit cleanly on top of your existing software stack, meaning zero forced migrations and zero disruption to your daily operations.',
  },
  {
    question: 'What happens after my AI automation system builds launch?',
    answer:
      'Every build includes a dedicated post-launch tuning window to monitor performance, squash bugs, and optimize your loops. For long-term peace of mind as your business scales, we also offer predictable monthly support retainers for continuous system architecture updates and modifications.',
  },
];

function getOffsetRelativeTo(
  el: HTMLElement,
  ancestor: HTMLElement
): { top: number; left: number; width: number; height: number } {
  let top = 0;
  let left = 0;
  let curr: HTMLElement | null = el;
  while (curr && curr !== ancestor) {
    top += curr.offsetTop;
    left += curr.offsetLeft;
    curr = curr.offsetParent as HTMLElement | null;
  }
  return {
    top,
    left,
    width: el.offsetWidth,
    height: el.offsetHeight,
  };
}

export default function ServicesPage() {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectTopic, setConnectTopic] = useState<string | undefined>(undefined);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [faqs, setFaqs] = useState(FAQS);

  const schematicGridRef = useRef<HTMLDivElement | null>(null);
  const circuitWrapRef = useRef<HTMLDivElement | null>(null);
  const card1Ref = useRef<HTMLDivElement | null>(null);
  const card2Ref = useRef<HTMLDivElement | null>(null);
  const card3Ref = useRef<HTMLDivElement | null>(null);
  const targetCardRef = useRef<HTMLDivElement | null>(null);

  const [circuitGeom, setCircuitGeom] = useState({
    width: 160,
    height: 560,
    y1: 92,
    y2: 280,
    y3: 468,
    boxTop: 150,
    boxBottom: 510,
    rightX: 160,
  });

  useEffect(() => {
    fetch('/api/public/content?type=faqs')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.items) && data.items.length > 0) {
          setFaqs(data.items);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const measure = () => {
      const grid = schematicGridRef.current;
      const circuit = circuitWrapRef.current;
      const c1 = card1Ref.current;
      const c2 = card2Ref.current;
      const c3 = card3Ref.current;
      const target = targetCardRef.current;
      if (!grid || !circuit || !c1 || !c2 || !c3 || !target) return;

      const cRect = getOffsetRelativeTo(circuit, grid);
      if (cRect.width < 10 || cRect.height < 10) return;

      const r1 = getOffsetRelativeTo(c1, grid);
      const r2 = getOffsetRelativeTo(c2, grid);
      const r3 = getOffsetRelativeTo(c3, grid);
      const rT = getOffsetRelativeTo(target, grid);

      setCircuitGeom({
        width: cRect.width,
        height: cRect.height,
        y1: Math.round(r1.top - cRect.top + r1.height / 2),
        y2: Math.round(r2.top - cRect.top + r2.height / 2),
        y3: Math.round(r3.top - cRect.top + r3.height / 2),
        boxTop: Math.round(rT.top - cRect.top),
        boxBottom: Math.round(rT.top - cRect.top + rT.height),
        rightX: Math.round(rT.left - cRect.left),
      });
    };

    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro && schematicGridRef.current) ro.observe(schematicGridRef.current);
    window.addEventListener('resize', measure);
    document.fonts?.ready?.then(measure);

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  };

  const { width: w, height: h, y1, y2, y3, boxTop, boxBottom, rightX } = circuitGeom;
  const boxHeight = Math.max(boxBottom - boxTop, 180);
  const xBus = Math.round(w * 0.72);
  const xLane1 = Math.round(w * 0.34);
  const xLane2 = Math.round(w * 0.21);
  const xLane3 = Math.round(w * 0.49);
  const nodeX = Math.round(w * 0.14);
  const bracketTop = Math.round(boxTop + 34);
  const bracketBottom = Math.round(boxBottom - 34);
  const yEntryTop = Math.round(boxTop + boxHeight * 0.28);
  const yEntryMid = Math.round(boxTop + boxHeight * 0.5);
  const yEntryLow = Math.round(boxTop + boxHeight * 0.68);

  const handleOpenConnect = (topic?: string) => {
    setConnectTopic(topic);
    setConnectModalOpen(true);
  };

  return (
    <div className="services-page-wrapper">
      {/* Top Navbar */}
      <Navbar
        onOpenConnect={handleOpenConnect}
        onOpenDemo={() => setVideoModalOpen(true)}
      />

      <main style={{ flex: 1 }}>
        {/* Systems Architecture Hero Section (Attachment 3 Top) */}
        <section className="services-hero-section">
          <div className="container">
            <div className="services-hero-grid">
              {/* Left Column: Pill, Title, Mission Subtitle */}
              <div data-aos="fade-up" data-aos-duration="600">
                <div className="tag-badge">
                  <span className="dot" />
                  SYSTEMS ARCHITECTURE
                </div>

                <h1 className="services-hero-title">
                  ARCHITECTURAL AI &<br />
                  WORKFLOW AUTOMATION
                </h1>

                <p className="services-hero-desc">
                  We engineer cold, precise, enterprise-grade AI systems and operational pipelines.
                  Eradicating friction, scaling capability, and enforcing structural logic across
                  high-stakes business environments.
                </p>
              </div>

              {/* Right Column: Floating Angled Badge Cards (SERVES & OUTCOMES) */}
              <div
                className="floating-cards-wrapper"
                data-aos="fade-left"
                data-aos-duration="700"
                data-aos-delay="150"
              >
                {/* Card 1: SERVES (Tilted clockwise) */}
                <div className="floating-badge-card card-serves">
                  <div className="floating-card-header">
                    <Image
                      src="/assets/bi_crosshair.svg"
                      alt=""
                      width={29}
                      height={29}
                      className="floating-card-icon"
                      aria-hidden="true"
                    />
                    <span className="floating-card-label">SERVES</span>
                  </div>
                  <p className="floating-card-text">
                    Technical founders, operational leaders, and scale-up engineering teams.
                  </p>
                </div>

                {/* Card 2: OUTCOMES (Tilted counter-clockwise, opposite of SERVES) */}
                <div className="floating-badge-card card-outcomes">
                  <div className="floating-card-header">
                    <Image
                      src="/assets/pajamas_todo-done.svg"
                      alt=""
                      width={28}
                      height={28}
                      className="floating-card-icon"
                      aria-hidden="true"
                    />
                    <span className="floating-card-label">OUTCOMES</span>
                  </div>
                  <p className="floating-card-text">
                    Systematized workflows, deterministic AI integration, zero-bloat product design.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* WHO WE HELP & TARGET OPERATIONAL PROFILES Section (Attachment 3 Lower) */}
        <section className="who-we-help-section">
          <div className="container">
            {/* Section Title */}
            <h2
              className="services-section-title"
              data-aos="fade-up"
              data-aos-duration="600"
            >
              WHO WE HELP
            </h2>

            {/* Schematic 3-column Layout */}
            <div className="schematic-layout-grid" ref={schematicGridRef}>
              {/* Left Column: 3 Category Cards with Corner Brackets */}
              <div className="schematic-cards-col">
                {/* Card 1: BUSINESSES & STARTUPS */}
                <div
                  ref={card1Ref}
                  className="schematic-corner-card"
                  data-aos="fade-right"
                  data-aos-duration="600"
                >
                  {/* Corner bracket accents ┌ ┐ └ ┘ */}
                  <span className="corner-bracket corner-tl" />
                  <span className="corner-bracket corner-tr" />
                  <span className="corner-bracket corner-bl" />
                  <span className="corner-bracket corner-br" />

                  {/* Header */}
                  <div className="schematic-card-header">
                    <div className="schematic-icon-badge">
                      <Users size={18} strokeWidth={2} />
                    </div>
                    <h3 className="schematic-card-title">BUSINESSES & STARTUPS</h3>
                  </div>

                  {/* Body */}
                  <p className="schematic-card-desc">
                    Scaling companies that have outgrown spreadsheets and disconnected tools. We provide
                    AI-powered systems and SaaS products to ensure reliable growth.
                  </p>
                </div>

                {/* Card 2: GOVERNMENT & PUBLIC SECTOR */}
                <div
                  ref={card2Ref}
                  className="schematic-corner-card"
                  data-aos="fade-right"
                  data-aos-duration="600"
                  data-aos-delay="100"
                >
                  <span className="corner-bracket corner-tl" />
                  <span className="corner-bracket corner-tr" />
                  <span className="corner-bracket corner-bl" />
                  <span className="corner-bracket corner-br" />

                  <div className="schematic-card-header">
                    <div className="schematic-icon-badge">
                      <Landmark size={18} strokeWidth={2} />
                    </div>
                    <h3 className="schematic-card-title">GOVERNMENT & PUBLIC SECTOR</h3>
                  </div>

                  <p className="schematic-card-desc">
                    Public sector departments modernising citizen and internal services. We use AI and
                    automation to improve response times while maintaining compliance and accountability.
                  </p>
                </div>

                {/* Card 3: EDUCATIONAL INSTITUTES */}
                <div
                  ref={card3Ref}
                  className="schematic-corner-card"
                  data-aos="fade-right"
                  data-aos-duration="600"
                  data-aos-delay="200"
                >
                  <span className="corner-bracket corner-tl" />
                  <span className="corner-bracket corner-tr" />
                  <span className="corner-bracket corner-bl" />
                  <span className="corner-bracket corner-br" />

                  <div className="schematic-card-header">
                    <div className="schematic-icon-badge">
                      <GraduationCap size={18} strokeWidth={2} />
                    </div>
                    <h3 className="schematic-card-title">EDUCATIONAL INSTITUTES</h3>
                  </div>

                  <p className="schematic-card-desc">
                    Educational institutions building digital learning platforms and data systems. We
                    deliver ethical AI experiences tailored to your community.
                  </p>
                </div>
              </div>

              {/* Middle Column: Schematic Bus Routing SVG Connector */}
              <div
                ref={circuitWrapRef}
                className="schematic-circuit-container"
                aria-hidden="true"
              >
                <svg
                  className="schematic-circuit-svg"
                  viewBox={`0 0 ${w} ${h}`}
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Card 1 Stem & Routing Path */}
                  <path
                    d={`M 0 ${y1} L ${xLane1} ${y1} L ${xLane1} ${yEntryMid} L ${xBus} ${yEntryMid}`}
                    stroke="#aba944"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx={nodeX} cy={y1} r={5.5} fill="#aba944" />

                  {/* Card 2 Stem & Routing Path */}
                  <path
                    d={`M 0 ${y2} L ${xLane2} ${y2} L ${xLane2} ${yEntryLow} L ${xBus} ${yEntryLow}`}
                    stroke="#aba944"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx={nodeX} cy={y2} r={5.5} fill="#aba944" />

                  {/* Card 3 Stem & Routing Path */}
                  <path
                    d={`M 0 ${y3} L ${xLane3} ${y3} L ${xLane3} ${yEntryTop} L ${xBus} ${yEntryTop}`}
                    stroke="#aba944"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx={nodeX} cy={y3} r={5.5} fill="#aba944" />

                  {/* Dashed Collector Bracket framing Target Profiles */}
                  <path
                    d={`M ${rightX} ${bracketTop} L ${xBus} ${bracketTop} L ${xBus} ${bracketBottom} L ${rightX} ${bracketBottom}`}
                    stroke="#aba944"
                    strokeWidth="1.6"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Right Column: TARGET OPERATIONAL PROFILES */}
              <div
                className="target-profiles-col"
                data-aos="fade-left"
                data-aos-duration="700"
              >
                {/* Header Tag and Title */}
                <div className="target-profiles-header">
                  <div className="tag-badge">
                    <span className="dot" />
                    OPERATIONAL FIT
                  </div>
                  <h3 className="target-profiles-title">TARGET OPERATIONAL PROFILES</h3>
                </div>

                {/* Profiles Box with Golden-Olive Dashed Border */}
                <div className="target-profiles-card" ref={targetCardRef}>
                  {/* Spec 1: PROFILE */}
                  <div className="profile-spec-item">
                    <div className="profile-spec-label">
                      <User size={15} strokeWidth={2} style={{ color: '#858e93' }} />
                      <span>PROFILE</span>
                    </div>
                    <div className="profile-spec-value">
                      Growth-stage B2B SaaS, Technical Consultancies, Financial Operations.
                    </div>
                  </div>

                  {/* Spec 2: PROBLEMS */}
                  <div className="profile-spec-item">
                    <div className="profile-spec-label">
                      <AlertTriangle size={15} strokeWidth={2} style={{ color: '#858e93' }} />
                      <span>PROBLEMS</span>
                    </div>
                    <div className="profile-spec-value">
                      Scaling manual data triage, fractured API ecosystems, unpredictable LLM outputs.
                    </div>
                  </div>

                  {/* Spec 3: READINESS SIGNALS */}
                  <div className="profile-spec-item">
                    <div className="profile-spec-label">
                      <Compass size={15} strokeWidth={2} style={{ color: '#858e93' }} />
                      <span>READINESS SIGNALS</span>
                    </div>
                    <div className="profile-spec-value">
                      Existing data architecture, clear operational bottlenecks, budget for systemic solutions.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CAPABILITY AREAS Section (Attachment 2) */}
        <section className="capability-areas-section">
          <div className="container">
            <div data-aos="fade-up" data-aos-duration="600">
              <div className="tag-badge" style={{ marginBottom: '12px' }}>
                <span className="dot" />
                ENGINEERING DEPTH
              </div>
              <h2 className="services-section-title" style={{ marginBottom: '0' }}>
                CAPABILITY AREAS
              </h2>
            </div>

            <div className="capability-grid">
              {/* Card 1: APPLIED AI SYSTEMS */}
              <div
                className="capability-card"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="100"
              >
                <div className="capability-visual-wrap">
                  <Image
                    src="/08d774092e8528d867ec484c9d68d25fb4e2d140.png"
                    alt="Applied AI Systems architecture"
                    width={560}
                    height={160}
                    className="capability-visual-img"
                  />
                </div>
                <h3 className="capability-card-title">APPLIED AI SYSTEMS</h3>
                <p className="capability-card-desc">
                  LLM orchestration, RAG pipelines, deterministic prompt engineering, semantic routing.
                </p>
              </div>

              {/* Card 2: WORKFLOW AUTOMATION */}
              <div
                className="capability-card"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="200"
              >
                <div className="capability-visual-wrap">
                  <Image
                    src="/9dcbed7372f63a4902087fc2fd0ebcb6e88b9c76.png"
                    alt="Workflow automation architecture"
                    width={560}
                    height={160}
                    className="capability-visual-img"
                  />
                </div>
                <h3 className="capability-card-title">WORKFLOW AUTOMATION</h3>
                <p className="capability-card-desc">
                  Zapier/Make enterprise architecture, custom API middleware, automated compliance logging.
                </p>
              </div>

              {/* Card 3: PRODUCT DESIGN */}
              <div
                className="capability-card"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="300"
              >
                <div className="capability-visual-wrap">
                  <Image
                    src="/2ebac0b4d80e7872badff49935e68ab57fae51b4.png"
                    alt="Product design state machine interface"
                    width={560}
                    height={160}
                    className="capability-visual-img"
                  />
                </div>
                <h3 className="capability-card-title">PRODUCT DESIGN</h3>
                <p className="capability-card-desc">
                  Utilitarian UI/UX, design system engineering, complex state-machine interfaces.
                </p>
              </div>

              {/* Card 4: TECHNICAL DELIVERY */}
              <div
                className="capability-card"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="400"
              >
                <div
                  className="terminal-window"
                  style={{
                    height: '190px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    marginBottom: '20px',
                    marginTop: 0,
                  }}
                  aria-label="Terminal snippet"
                >
                  <div className="terminal-title-header">&gt;_ phx-model-compiler</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <div>
                      <span style={{ color: '#4ade80', marginRight: '8px' }}>$</span>
                      <span style={{ color: '#e6edf3' }}>phx optimize --target=private-vpc</span>
                    </div>
                    <div style={{ color: '#7d8b99' }}>
                      <span style={{ marginRight: '6px' }}>›</span>
                      Loading proprietary dataset (8.4GB)...
                    </div>
                    <div style={{ color: '#7d8b99' }}>
                      <span style={{ marginRight: '6px' }}>›</span>
                      Deploying safe guardrails:{' '}
                      <span style={{ color: '#d4cf60', fontWeight: 600 }}>SUCCESS [0.04ms]</span>
                    </div>
                  </div>
                </div>
                <h3 className="capability-card-title">TECHNICAL DELIVERY</h3>
                <p className="capability-card-desc">
                  Next.js/React development, Prisma/database schema engineering, legacy system bridging.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ENGAGEMENT MODELS Section (Attachment 3) */}
        <section className="engagement-models-section">
          <div className="container">
            <h2
              className="services-section-title"
              data-aos="fade-up"
              data-aos-duration="600"
              style={{ marginBottom: '0' }}
            >
              ENGAGEMENT MODELS
            </h2>

            <div
              className="engagement-table-card"
              data-aos="fade-up"
              data-aos-duration="700"
              data-aos-delay="100"
            >
              <div className="engagement-table-header">
                <span className="engagement-th">MODEL</span>
                <span className="engagement-th">EXPECTATIONS &amp; EXECUTION</span>
                <span className="engagement-th">TYPICAL USE CASES</span>
              </div>

              {/* Row 1: ADVISORY */}
              <div className="engagement-table-row">
                <div className="engagement-col-model">ADVISORY</div>
                <div className="engagement-col-expectations">
                  Strategic technical audits, architecture planning, and executive AI roadmapping.
                </div>
                <div className="engagement-col-cases">
                  Pre-build phase, technical due diligence.
                </div>
              </div>

              {/* Row 2: SCOPED DELIVERY */}
              <div className="engagement-table-row">
                <div className="engagement-col-model">SCOPED DELIVERY</div>
                <div className="engagement-col-expectations">
                  Fixed-timeline, strict-SOW execution. Deterministic deliverables with defined acceptance criteria.
                </div>
                <div className="engagement-col-cases">
                  Standalone internal tooling, initial MVP builds.
                </div>
              </div>

              {/* Row 3: EMBEDDED COLLAB */}
              <div className="engagement-table-row">
                <div className="engagement-col-model">EMBEDDED COLLAB</div>
                <div className="engagement-col-expectations">
                  Direct integration with internal engineering teams. Co-building and knowledge transfer.
                </div>
                <div className="engagement-col-cases">
                  Augmenting existing technical teams.
                </div>
              </div>

              {/* Row 4: RETAINED PARTNER */}
              <div className="engagement-table-row">
                <div className="engagement-col-model">RETAINED PARTNER</div>
                <div className="engagement-col-expectations">
                  Long-term iterative maintenance, SLA-backed support, and continuous system optimization.
                </div>
                <div className="engagement-col-cases">
                  Post-launch operations, mission-critical infrastructure.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DELIVERY MODELS & DELIVERY STANDARDS Section (Attachment 4) */}
        <section className="delivery-models-section">
          <div className="container">
            {/* DELIVERY MODELS */}
            <h2
              className="services-section-title"
              data-aos="fade-up"
              data-aos-duration="600"
              style={{ marginBottom: '0' }}
            >
              DELIVERY MODELS
            </h2>

            <div className="delivery-steps-grid">
              {/* Step 01: DISCOVERY */}
              <div
                className="delivery-step-card step-1"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="100"
              >
                <span className="delivery-step-num">01</span>
                <h3 className="delivery-step-title">DISCOVERY</h3>
                <p className="delivery-step-desc">
                  System mapping, stakeholder alignment, constraint identification.
                </p>
              </div>

              {/* Step 02: SHAPING */}
              <div
                className="delivery-step-card step-2"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="200"
              >
                <span className="delivery-step-num">02</span>
                <h3 className="delivery-step-title">SHAPING</h3>
                <p className="delivery-step-desc">
                  Blueprint drafting, schema design, technical risk assessment.
                </p>
              </div>

              {/* Step 03: BUILD */}
              <div
                className="delivery-step-card step-3"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="300"
              >
                <span className="delivery-step-num">03</span>
                <h3 className="delivery-step-title">BUILD</h3>
                <p className="delivery-step-desc">
                  Surgical engineering, strict version control, zero-bloat code implementation.
                </p>
              </div>

              {/* Step 04: ROLLOUT */}
              <div
                className="delivery-step-card step-4"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="400"
              >
                <span className="delivery-step-num">04</span>
                <h3 className="delivery-step-title">ROLLOUT</h3>
                <p className="delivery-step-desc">
                  Staged deployment, monitoring integration, functional hand-off.
                </p>
              </div>

              {/* Step 05: ITERATION */}
              <div
                className="delivery-step-card step-5"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="500"
              >
                <span className="delivery-step-num">05</span>
                <h3 className="delivery-step-title">ITERATION</h3>
                <p className="delivery-step-desc">
                  Performance auditing, bottleneck resolution, usage-based optimization.
                </p>
              </div>
            </div>

            {/* DELIVERY STANDARDS */}
            <div style={{ marginTop: '80px' }}>
              <h2
                className="services-section-title"
                data-aos="fade-up"
                data-aos-duration="600"
                style={{ marginBottom: '0' }}
              >
                DELIVERY STANDARDS
              </h2>

              <div className="delivery-standards-grid">
                {/* Standard 1: Quality Standards */}
                <div
                  className="delivery-standard-col"
                  data-aos="fade-up"
                  data-aos-duration="600"
                  data-aos-delay="100"
                >
                  <div className="delivery-standard-icon">&lt; &gt;</div>
                  <h3 className="delivery-standard-title">Quality Standards</h3>
                  <p className="delivery-standard-desc">
                    Type-safe code, rigorous QA, strict linting rules.
                  </p>
                </div>

                {/* Standard 2: Documentation Approach */}
                <div
                  className="delivery-standard-col"
                  data-aos="fade-up"
                  data-aos-duration="600"
                  data-aos-delay="200"
                >
                  <div className="delivery-standard-icon">&lt; &gt;</div>
                  <h3 className="delivery-standard-title">Documentation Approach</h3>
                  <p className="delivery-standard-desc">
                    Living architectural blueprints, inline codebase comments, PRD maintenance.
                  </p>
                </div>

                {/* Standard 3: Communication Cadence */}
                <div
                  className="delivery-standard-col"
                  data-aos="fade-up"
                  data-aos-duration="600"
                  data-aos-delay="300"
                >
                  <div className="delivery-standard-icon">&lt; &gt;</div>
                  <h3 className="delivery-standard-title">Communication Cadence</h3>
                  <p className="delivery-standard-desc">
                    Async-first, weekly executive summaries, zero unnecessary syncs.
                  </p>
                </div>

                {/* Standard 4: Operational Discipline */}
                <div
                  className="delivery-standard-col"
                  data-aos="fade-up"
                  data-aos-duration="600"
                  data-aos-delay="400"
                >
                  <div className="delivery-standard-icon">&lt; &gt;</div>
                  <h3 className="delivery-standard-title">Operational Discipline</h3>
                  <p className="delivery-standard-desc">
                    Strict sprint boundaries, scoped accountability, transparent issue tracking.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INDICATIVE PACKAGES Section (Attachment 1) */}
        <section className="indicative-packages-section">
          <div className="container">
            <div data-aos="fade-up" data-aos-duration="600" style={{ textAlign: 'center' }}>
              <h2 className="services-section-title" style={{ textAlign: 'center', marginBottom: '0' }}>
                INDICATIVE PACKAGES
              </h2>
              <p className="packages-subtitle">
                Every engagement is scoped to your systems on the discovery call. These are starting points, not fixed quotes.
              </p>
            </div>

            <div className="packages-grid">
              {/* Card 1: Audit */}
              <div
                className="package-card"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="100"
              >
                <div>
                  <div className="package-tag">
                    <span className="package-tag-dot" />
                    Audit
                  </div>
                  <h3 className="package-price">Starting at £2,500</h3>
                  <p className="package-desc">
                    A single operational audit bottleneck mapping, stack review, and a written automation roadmap.
                  </p>
                  <div className="package-features-list">
                    <div className="package-feature-item">
                      <Check size={16} className="package-feature-check" />
                      <span>Full workflow audit</span>
                    </div>
                    <div className="package-feature-item">
                      <Check size={16} className="package-feature-check" />
                      <span>Written roadmap &amp; ROI model</span>
                    </div>
                    <div className="package-feature-item">
                      <Check size={16} className="package-feature-check" />
                      <span>1 stakeholder review call</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenConnect('Package: Audit')}
                  className="package-btn-outline"
                >
                  DISCUSS SCOPE
                </button>
              </div>

              {/* Card 2: MOST POPULAR (Automation Build) */}
              <div
                className="package-card-featured-wrapper"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="200"
              >
                <div className="package-featured-badge">
                  <Zap size={16} fill="currentColor" />
                  MOST POPULAR
                </div>
                <div className="package-card-featured-inner" style={{ margin: '8px' }}>
                  <div >
                    <div className="package-tag">
                      <span className="package-tag-dot" />
                      Automation Build
                    </div>
                    <h3 className="package-price">Starting at £8,000</h3>
                    <p className="package-desc">
                      End-to-end pipeline design and deployment for one core workflow, integrated with your existing stack.
                    </p>
                    <div className="package-features-list">
                      <div className="package-feature-item">
                        <Check size={16} className="package-feature-check" />
                        <span>Everything in Audit</span>
                      </div>
                      <div className="package-feature-item">
                        <Check size={16} className="package-feature-check" />
                        <span>Full pipeline build &amp; deployment</span>
                      </div>
                      <div className="package-feature-item">
                        <Check size={16} className="package-feature-check" />
                        <span>30 days of tuning post-launch</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenConnect('Package: Automation Build')}
                    className="package-btn-solid"
                  >
                    DISCUSS SCOPE
                  </button>
                </div>
              </div>

              {/* Card 3: Systems Partner */}
              <div
                className="package-card"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="300"
              >
                <div>
                  <div className="package-tag">
                    <span className="package-tag-dot" />
                    Systems Partner
                  </div>
                  <h3 className="package-price">Custom</h3>
                  <p className="package-desc">
                    Ongoing architecture partnership across multiple systems, with a dedicated build and support cadence.
                  </p>
                  <div className="package-features-list">
                    <div className="package-feature-item">
                      <Check size={16} className="package-feature-check" />
                      <span>Everything in Automation Build</span>
                    </div>
                    <div className="package-feature-item">
                      <Check size={16} className="package-feature-check" />
                      <span>Multi-system integration</span>
                    </div>
                    <div className="package-feature-item">
                      <Check size={16} className="package-feature-check" />
                      <span>Dedicated monthly capacity</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenConnect('Package: Systems Partner')}
                  className="package-btn-outline"
                >
                  DISCUSS SCOPE
                </button>
              </div>
            </div>

            <p className="packages-footer-note" style={{ color: 'black'}}>
              Exact pricing is confirmed on your discovery call, scoped to your systems and volume.
            </p>
          </div>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS Section (Attachment 2) */}
        <section className="services-faq-section">
          <div className="container">
            <h2
              className="services-section-title"
              data-aos="fade-up"
              data-aos-duration="600"
              style={{ textAlign: 'center', marginBottom: '0' }}
            >
              FREQUENTLY ASKED QUESTIONS
            </h2>

            <div className="services-faq-list">
              {faqs.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={index}
                    className="faq-card"
                    data-aos="fade-up"
                    data-aos-duration="600"
                    data-aos-delay={index * 60}
                    onClick={() => toggleFaq(index)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleFaq(index);
                      }
                    }}
                    aria-expanded={isOpen}
                  >
                    <div className="faq-header">
                      <h3 className="faq-question">{faq.question}</h3>
                      <span className="faq-toggle-btn" aria-hidden="true">
                        {isOpen ? <X size={18} /> : <Plus size={18} />}
                      </span>
                    </div>
                    {isOpen && (
                      <p className="faq-answer">{faq.answer}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* LET'S CONNECT Section (Attachment 3) */}
        <section className="services-connect-section">
          <div className="container">
            <div
              className="connect-banner-card"
              data-aos="fade-up"
              data-aos-duration="700"
            >
              {/* Left Column: Title & Text */}
              <div>
                <h2 className="connect-banner-title">LET&apos;S CONNECT</h2>
                <p className="connect-banner-subheading">Ready to automate your workflows?</p>
                <p className="connect-banner-text">
                  Choose an option below to connect with us.
                  <br />
                  Start with a brief Intro Call to see if we&apos;re a great fit, or select a
                  deep-dive Discovery Session to map out your specific solution.
                </p>
              </div>

              {/* Right Column: 2 Booking Option Cards */}
              <div className="connect-options-box">
                {/* Option 1: INTRO CALL */}
                <button
                  type="button"
                  className="connect-option-card"
                  onClick={() => setBookingModalOpen(true)}
                >
                  <div>
                    <h4 className="connect-option-title">INTRO CALL</h4>
                    <p className="connect-option-desc">
                      A quick 15-minute vibe check to discuss your project and ensure we&apos;re the perfect fit for each other.
                    </p>
                  </div>
                  <div className="connect-option-duration">
                    <Clock size={14} />
                    <span>15m</span>
                  </div>
                </button>

                {/* Option 2: DISCOVERY SESSION */}
                <button
                  type="button"
                  className="connect-option-card"
                  onClick={() => setBookingModalOpen(true)}
                >
                  <div>
                    <h4 className="connect-option-title">DISCOVERY SESSION</h4>
                    <p className="connect-option-desc">
                      A deep-dive 30-minute strategy session to map out your specific goals and uncover workflow bottlenecks.
                    </p>
                  </div>
                  <div className="connect-option-duration">
                    <Clock size={14} />
                    <span>30m</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer onOpenDemo={() => setVideoModalOpen(true)} />

      {/* Modals */}
      <VideoModal
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
      />

      <BookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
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

