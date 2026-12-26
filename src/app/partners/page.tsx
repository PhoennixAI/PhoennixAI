'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ConnectModal from '@/components/ConnectModal';
import VideoModal from '@/components/VideoModal';
import PartnerModal from '@/components/PartnerModal';
import {
  Network,
  ShieldCheck,
  Cpu,
  Briefcase,
  Truck,
  Globe,
  CornerDownRight,
  SquareCheck,
} from 'lucide-react';

interface PartnerModel {
  id: string;
  title: string;
  selectValue: string;
  icon: React.ReactNode;
  description: string;
  responsibilities: string[];
  fitCriteria: string[];
  pattern: string;
}

const PARTNER_MODELS: PartnerModel[] = [
  {
    id: 'technology',
    title: 'TECHNOLOGY PARTNER',
    selectValue: 'Technology Partner',
    icon: <Cpu size={17} strokeWidth={1.7} />,
    description:
      'ISVs and platforms integrating directly with PhoennixAI APIs to create enhanced joint solutions.',
    responsibilities: [
      'Maintain API compatibility and security standards',
      'Provide tier-1 support for joint integrations',
      'Co-author technical documentation',
    ],
    fitCriteria: [
      'Enterprise-grade platform architecture',
      'Overlapping ideal customer profiles',
      'Dedicated product engineering resources',
    ],
    pattern:
      'Embedding our predictive intelligence engine into an existing core banking or ERP platform.',
  },
  {
    id: 'referral',
    title: 'REFERRAL PARTNER',
    selectValue: 'Referral Partner',
    icon: <Briefcase size={17} strokeWidth={1.7} />,
    description:
      'Strategic consultancies and advisors who introduce PhoennixAI to clients solving complex operational challenges.',
    responsibilities: [
      'Identify qualified enterprise opportunities',
      'Facilitate executive introductions',
      'Provide context on client operational constraints',
    ],
    fitCriteria: [
      'Trusted advisor status in target industries',
      'Deep understanding of AI transformation barriers',
      'Established executive networks',
    ],
    pattern:
      'A digital transformation consultancy bringing PhoennixAI into a broader supply chain transformation programme.',
  },
  {
    id: 'delivery',
    title: 'DELIVERY PARTNER',
    selectValue: 'Delivery Partner',
    icon: <Truck size={17} strokeWidth={1.7} />,
    description:
      'System integrators and implementation specialists who architect, deploy, and manage PhoennixAI solutions for end clients.',
    responsibilities: [
      'Lead deployment architecture and data ingestion',
      'Manage change management and user adoption',
      'Provide ongoing managed services',
    ],
    fitCriteria: [
      'Proven track record in complex data systems',
      'Certified engineering and architecture teams',
      'Agile deployment methodologies',
    ],
    pattern:
      'A specialized data engineering firm migrating a logistics company to our autonomous operations stack.',
  },
  {
    id: 'reseller',
    title: 'RESELLER PARTNER',
    selectValue: 'Reseller Partner',
    icon: <Globe size={17} strokeWidth={1.7} />,
    description:
      'Value-Added Resellers (VARs) who manage the end-to-end commercial lifecycle for PhoennixAI licenses in specific regions or verticals.',
    responsibilities: [
      'Manage regional sales cycles and procurement',
      'Provide localized commercial support',
      'Drive territorial market expansion',
    ],
    fitCriteria: [
      'Strong regional or vertical market presence',
      'Sophisticated enterprise software sales capabilities',
      'Ability to support localized compliance requirements',
    ],
    pattern:
      'A regional software distributor offering our enterprise tier to public sector entities with established procurement frameworks.',
  },
];

const PARTNERSHIP_BENEFITS = [
  {
    category: 'REVENUE OPPORTUNITY',
    definition:
      'Structured margins, predictable referral fees, and expanded service delivery revenue potential.',
  },
  {
    category: 'DELIVERY LEVERAGE',
    definition:
      'Access to proprietary deployment tools, architectural blueprints, and dedicated enablement resources.',
  },
  {
    category: 'TECHNICAL ALIGNMENT',
    definition:
      'Early API access, roadmap visibility, and direct channels to PhoennixAI product engineering.',
  },
  {
    category: 'MARKET ACCESS',
    definition:
      'Co-marketing initiatives, brand alignment in joint collateral, and territorial reach expansion.',
  },
  {
    category: 'RELATIONSHIP DEPTH',
    definition:
      'Dedicated partner account management, quarterly business reviews, and executive sponsorship for strategic deals.',
  },
];

const BASELINE_EXPECTATIONS = [
  {
    title: 'QUALITY BAR',
    description:
      'Mandatory adherence to our rigorous technical, security, and operational standards to ensure flawless client experiences.',
  },
  {
    title: 'COMMUNICATION STANDARDS',
    description:
      'Strict SLAs for response times, radical transparency on deployment challenges, and clear, documented escalation paths.',
  },
  {
    title: 'COMMERCIAL CLARITY',
    description:
      'Transparent revenue sharing agreements, unambiguous operational terms, and standardized contract structures.',
  },
  {
    title: 'MUTUAL ACCOUNTABILITY',
    description:
      'Review-based relationship management featuring joint KPI tracking, performance milestones, and continuous feedback loops.',
  },
];

const COLLABORATION_STEPS = [
  {
    num: '01',
    title: 'Submission & Review',
    description:
      "Fill in a quick intake form to share your organization's core technical capabilities and ecosystem goals.",
    cardClass: 'pathway-card-1',
  },
  {
    num: '02',
    title: 'Ecosystem Evaluation',
    description:
      'An internal review by our core architecture team to ensure unified standards and capacity mapping.',
    cardClass: 'pathway-card-2',
  },
  {
    num: '03',
    title: 'Alignment Strategy',
    description:
      'A direct session with our solutions team to explore technical feasibility, integration paths, and market approach.',
    cardClass: 'pathway-card-3',
  },
  {
    num: '04',
    title: 'Framework Activation',
    description:
      'Formalizing our alliance through structured term sheets, sandboxed API access, and initial sprint planning.',
    cardClass: 'pathway-card-4',
  },
];

export default function PartnersPage() {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectTopic, setConnectTopic] = useState<string | undefined>(undefined);
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [selectedPathway, setSelectedPathway] = useState<string>('Technology Partner');

  const handleOpenConnect = (topic?: string) => {
    setConnectTopic(topic);
    setConnectModalOpen(true);
  };

  const handleSelectPathway = (pathwayName: string) => {
    setSelectedPathway(pathwayName);
    setPartnerModalOpen(true);
  };

  return (
    <div className="partners-page-wrapper">
      {/* Top Navbar */}
      <Navbar
        onOpenConnect={handleOpenConnect}
        onOpenDemo={() => setVideoModalOpen(true)}
      />

      <main>
        {/* SECTION 1: Hero, Collaboration Values, Audience Alignment & Current Partners */}
        <section className="partners-hero-section">
          <div className="container">
            <div data-aos="fade-up" data-aos-duration="600">
              <div className="partners-pill-badge">
                <span className="dot" />
                ECOSYSTEM INTEGRATION
              </div>

              <h1 className="partners-hero-title">PARTNERSHIP</h1>

              <p className="partners-hero-subtitle">
                We partner with leading technical organizations to deploy high-performance AI
                solutions across enterprise networks. Built on absolute transparency and shared
                technical standards, we help our strategic network scale complex workflows
                seamlessly.
              </p>
            </div>

            {/* Two Overview Cards */}
            <div className="partners-overview-grid">
              {/* Card 1: Collaboration Values */}
              <div
                className="partners-overview-card"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="100"
              >
                <div className="partners-icon-panel panel-values">
                  <div className="partners-icon-circle">
                    <Network size={22} strokeWidth={1.9} />
                  </div>
                </div>
                <div className="partners-overview-body">
                  <h2 className="partners-overview-title">COLLABORATION VALUES</h2>
                  <p className="partners-overview-desc">
                    We value highly technical, delivery-focused collaborations. We seek partners
                    who share our commitment to world-class engineering execution, transparent
                    communication, and measurable commercial outcomes.
                  </p>
                </div>
              </div>

              {/* Card 2: Audience Alignment */}
              <div
                className="partners-overview-card"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="180"
              >
                <div className="partners-icon-panel panel-alignment">
                  <div className="partners-icon-circle">
                    <ShieldCheck size={22} strokeWidth={1.9} />
                  </div>
                </div>
                <div className="partners-overview-body">
                  <h2 className="partners-overview-title">AUDIENCE ALIGNMENT</h2>
                  <p className="partners-overview-desc">
                    This pathway is exclusively designed for established enterprise technology
                    providers, specialized systems integrators, strategic consultancies, and
                    proven value-added resellers focused on scaling AI deployments.
                  </p>
                </div>
              </div>
            </div>

            {/* Current & Future Partners Strip */}
            <div
              className="partners-strip-wrapper"
              data-aos="fade-up"
              data-aos-duration="600"
              data-aos-delay="220"
            >
              <div className="partners-strip-header">
                <span className="partners-strip-line left" />
                <span className="partners-strip-label">CURRENT &amp; FUTURE PARTNERS</span>
                <span className="partners-strip-line right" />
              </div>

              <div className="partners-logos-row">
                <div className="partner-logo-slot">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/1a8cbf2502a4a777bf7407575f27763a47a8789e.png"
                    alt="NVIDIA"
                    className="partner-logo-nvidia"
                  />
                </div>
                <div className="partner-logo-slot">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/a3c8f671a9405dad770cdcd00b6fdde7a3a8ef99.png"
                    alt="AWS"
                    className="partner-logo-aws"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Partnership Models */}
        <section className="partner-models-section" id="models">
          <div className="container">
            <div data-aos="fade-up" data-aos-duration="600">
              <div className="partners-pill-badge">
                <span className="dot" />
                ARCHITECTURAL CONFIGURATIONS
              </div>
              <h2 className="partners-section-title">PARTNERSHIP MODELS</h2>
            </div>

            <div className="partner-models-grid">
              {PARTNER_MODELS.map((model, idx) => (
                <article
                  key={model.id}
                  className="partner-model-card"
                  data-aos="fade-up"
                  data-aos-duration="600"
                  data-aos-delay={idx * 80}
                >
                  <div>
                    <div className="partner-model-head">
                      <div className="partner-model-icon">{model.icon}</div>
                      <h3 className="partner-model-title">{model.title}</h3>
                    </div>

                    <p className="partner-model-desc">{model.description}</p>

                    <div className="partner-model-sublabel">RESPONSIBILITIES</div>
                    <ul className="partner-model-list">
                      {model.responsibilities.map((item) => (
                        <li key={item}>
                          <CornerDownRight size={14} strokeWidth={2} className="partner-list-arrow" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="partner-model-sublabel">FIT CRITERIA</div>
                    <ul className="partner-model-list">
                      {model.fitCriteria.map((item) => (
                        <li key={item}>
                          <SquareCheck size={14} strokeWidth={1.8} className="partner-list-check" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="partner-model-footer">
                    <div className="partner-model-sublabel">PATTERN</div>
                    <p className="partner-pattern-text">{model.pattern}</p>
                    <button
                      type="button"
                      className="partner-pathway-btn"
                      onClick={() => handleSelectPathway(model.selectValue)}
                    >
                      SELECT PATHWAY
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3: Partnership Benefits */}
        <section className="partner-benefits-section" id="benefits">
          <div className="container">
            <div data-aos="fade-up" data-aos-duration="600">
              <div className="partners-pill-badge">
                <span className="dot" />
                VALUE EXTRACTION
              </div>
              <h2 className="partners-section-title">PARTNERSHIP BENEFITS</h2>
            </div>

            <div
              className="partner-benefits-table-card"
              data-aos="fade-up"
              data-aos-duration="650"
              data-aos-delay="100"
            >
              <div className="partner-benefits-header">
                <div className="partner-benefits-th">CATEGORY</div>
                <div className="partner-benefits-th">DEFINITION</div>
              </div>

              <div>
                {PARTNERSHIP_BENEFITS.map((row) => (
                  <div key={row.category} className="partner-benefits-row">
                    <div className="partner-benefits-category">{row.category}</div>
                    <div className="partner-benefits-definition">{row.definition}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Baseline Expectations */}
        <section className="partner-expectations-section" id="expectations">
          <div className="container">
            <div data-aos="fade-up" data-aos-duration="600">
              <div className="partners-pill-badge">
                <span className="dot" />
                OPERATIONAL PROTOCOL
              </div>
              <h2 className="partners-section-title">BASELINE EXPECTATIONS</h2>
            </div>

            <div className="partner-expectations-grid">
              {BASELINE_EXPECTATIONS.map((item, idx) => (
                <div
                  key={item.title}
                  className="partner-expectation-card"
                  data-aos="fade-up"
                  data-aos-duration="600"
                  data-aos-delay={idx * 80}
                >
                  <h3 className="partner-expectation-title">{item.title}</h3>
                  <p className="partner-expectation-desc">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 5: Collaboration Pathway (Execution Sequence) */}
        <section className="partner-pathway-section" id="pathway">
          <div className="container">
            <div data-aos="fade-up" data-aos-duration="600">
              <div className="partners-pill-badge">
                <span className="dot" />
                EXECUTION SEQUENCE
              </div>
              <h2 className="partners-section-title">COLLABORATION PATHWAY</h2>
            </div>

            {/* Desktop Pixel-Perfect Wave Diagram */}
            <div
              className="pathway-canvas-desktop"
              data-aos="fade-up"
              data-aos-duration="750"
              data-aos-delay="100"
            >
              <svg
                className="pathway-wave-svg"
                viewBox="0 0 1200 660"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <defs>
                  <filter id="pathwayWaveShadow" x="-10%" y="-20%" width="120%" height="150%">
                    <feDropShadow
                      dx="0"
                      dy="5"
                      stdDeviation="3.5"
                      floodColor="#1a2226"
                      floodOpacity="0.16"
                    />
                  </filter>
                  <filter id="pathwayDotShadow" x="-40%" y="-40%" width="180%" height="180%">
                    <feDropShadow
                      dx="0"
                      dy="2"
                      stdDeviation="2"
                      floodColor="#000000"
                      floodOpacity="0.14"
                    />
                  </filter>
                </defs>

                {/* Faded Large Step Numbers (01, 02, 03, 04) */}
                <text x="80" y="490" className="pathway-step-watermark">
                  01
                </text>
                <text x="330" y="256" className="pathway-step-watermark">
                  02
                </text>
                <text x="642" y="458" className="pathway-step-watermark">
                  03
                </text>
                <text x="945" y="232" className="pathway-step-watermark">
                  04
                </text>

                {/* Vertical Dashed Connector Lines */}
                {/* Node 01 (66, 488) -> Up to Card 1 bottom (y=218) */}
                <line
                  x1="66"
                  y1="222"
                  x2="66"
                  y2="474"
                  stroke="#5e666a"
                  strokeWidth="1.25"
                  strokeDasharray="6 7"
                  strokeLinecap="round"
                />
                {/* Node 02 (338, 266) -> Down to Card 2 top (y=528) */}
                <line
                  x1="338"
                  y1="280"
                  x2="338"
                  y2="522"
                  stroke="#5e666a"
                  strokeWidth="1.25"
                  strokeDasharray="6 7"
                  strokeLinecap="round"
                />
                {/* Node 03 (642, 418) -> Up to Card 3 bottom (y=152) */}
                <line
                  x1="642"
                  y1="158"
                  x2="642"
                  y2="404"
                  stroke="#5e666a"
                  strokeWidth="1.25"
                  strokeDasharray="6 7"
                  strokeLinecap="round"
                />
                {/* Node 04 (954, 242) -> Down to Card 4 top (y=502) */}
                <line
                  x1="954"
                  y1="256"
                  x2="954"
                  y2="496"
                  stroke="#5e666a"
                  strokeWidth="1.25"
                  strokeDasharray="6 7"
                  strokeLinecap="round"
                />

                {/* Smooth Tubular Wave Curve - Outer Metallic Slate Body */}
                <path
                  d="M 66 488 C 122 356, 224 266, 338 266 C 450 266, 514 418, 642 418 C 770 418, 846 242, 954 242 C 1038 242, 1084 316, 1126 356"
                  stroke="#5b6d75"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#pathwayWaveShadow)"
                />
                {/* Smooth Tubular Wave Curve - Inner Highlight Ridge */}
                <path
                  d="M 66 488 C 122 356, 224 266, 338 266 C 450 266, 514 418, 642 418 C 770 418, 846 242, 954 242 C 1038 242, 1084 316, 1126 356"
                  stroke="#cfd7db"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* 4 Olive Nodes */}
                <circle cx="66" cy="488" r="9.5" fill="#aba944" filter="url(#pathwayDotShadow)" />
                <circle cx="338" cy="266" r="9.5" fill="#aba944" filter="url(#pathwayDotShadow)" />
                <circle cx="642" cy="418" r="9.5" fill="#aba944" filter="url(#pathwayDotShadow)" />
                <circle cx="954" cy="242" r="9.5" fill="#aba944" filter="url(#pathwayDotShadow)" />
              </svg>

              {/* 4 Precisely Positioned Step Cards */}
              {COLLABORATION_STEPS.map((step) => (
                <div key={step.num} className={`pathway-step-card ${step.cardClass}`}>
                  <h3 className="pathway-card-title">{step.title}</h3>
                  <p className="pathway-card-desc">{step.description}</p>
                </div>
              ))}
            </div>

            {/* Mobile / Tablet Responsive Timeline Fallback */}
            <div className="pathway-timeline-mobile">
              {COLLABORATION_STEPS.map((step, idx) => (
                <div key={step.num} className="pathway-mobile-item">
                  <div className="pathway-mobile-rail">
                    <span className="pathway-mobile-dot" />
                    {idx < COLLABORATION_STEPS.length - 1 && (
                      <span className="pathway-mobile-line" />
                    )}
                  </div>
                  <div className="pathway-mobile-card">
                    <span className="pathway-mobile-num">{step.num}</span>
                    <h3 className="pathway-card-title">{step.title}</h3>
                    <p className="pathway-card-desc">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6: Ready To Grow Together? CTA Banner */}
        <section className="partner-cta-section">
          <div className="container">
            <div
              className="partner-cta-card"
              data-aos="fade-up"
              data-aos-duration="700"
            >
              <div className="partner-cta-content">
                <h2 className="partner-cta-title">Ready To Grow Together?</h2>
                <p className="partner-cta-subtitle">
                  Initiate our partner evaluation process below to share your organization&apos;s
                  technical capabilities. Our team reviews every profile to build long-term
                  strategic alignment
                </p>
                <button
                  type="button"
                  className="partner-cta-btn"
                  onClick={() => handleSelectPathway('Technology Partner')}
                >
                  Apply to Partner
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer onOpenDemo={() => setVideoModalOpen(true)} />

      {/* Modals */}
      <PartnerModal
        isOpen={partnerModalOpen}
        onClose={() => setPartnerModalOpen(false)}
        initialType={selectedPathway}
      />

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

