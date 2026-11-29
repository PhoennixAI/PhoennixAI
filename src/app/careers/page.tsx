'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ConnectModal from '@/components/ConnectModal';
import VideoModal from '@/components/VideoModal';
import SafeRichContent from '@/components/SafeRichContent';
import {
  CornerDownRight,
  ChevronDown,
  Upload,
  Check,
  X,
  FileText,
} from 'lucide-react';

const OPERATING_PRINCIPLES = [
  {
    title: 'FIRST PRINCIPLES THINKING',
    description:
      'Break problems down to fundamental truths. Discard analogies and build solutions from the absolute ground up.',
  },
  {
    title: 'ABSOLUTE OWNERSHIP',
    description:
      'Drive outcomes, not just outputs. End-to-end responsibility is non-negotiable within our system architecture.',
  },
  {
    title: 'RADICAL TRANSPARENCY',
    description:
      'Clear feedback loops and unshielded truth-seeking. We optimize for accuracy over diplomacy.',
  },
  {
    title: 'SPEED AS A HABIT',
    description:
      'Velocity is the ultimate weapon in competitive markets. Perfect deployment tomorrow is inferior to a functional release today.',
  },
];

interface AdvantageCell {
  title: string;
  items?: string[];
  description?: string;
}

const STRUCTURAL_ADVANTAGE_ROWS: [AdvantageCell, AdvantageCell][] = [
  [
    {
      title: 'RADICAL TRANSPARENCY',
      items: ['Private Medical Insurance', 'Dental Plan', 'Fitness Allowance'],
    },
    {
      title: 'FINANCIAL',
      items: ['Competitive Salary', 'Pension Scheme', 'Annual Bonus'],
    },
  ],
  [
    {
      title: 'WORKSPACE',
      items: [
        'Remote Setup',
        'High-performance Computing Access',
        'Internet Stipend',
      ],
    },
    {
      title: 'TIME OFF',
      items: ['28 Days Annual Leave', 'Bank Holidays', 'Volunteer Days'],
    },
  ],
  [
    {
      title: 'LEADERSHIP PATH',
      description: 'Fast-track to Principal Auditor or Team Lead.',
    },
    {
      title: 'SKILL EXPANSION',
      description: 'Access to cutting-edge AI diagnostic tools and training.',
    },
  ],
  [
    {
      title: 'MENTORSHIP',
      description: 'Direct collaboration with C-level technical executives.',
    },
    {
      title: 'IMPACT',
      description:
        'Drive the foundational architecture for high-profile client projects.',
    },
  ],
  [
    {
      title: 'ARCHITECTURAL LEAD',
      description:
        'Lead the strategy blueprinting for major enterprise accounts.',
    },
    {
      title: 'INNOVATION HUB',
      description: 'Dedicated time for researching novel AI applications.',
    },
  ],
  [
    {
      title: 'INDUSTRY PRESENCE',
      description:
        'Opportunities to speak at conferences and publish whitepapers.',
    },
    {
      title: 'CROSS-TRAINING',
      description:
        'Exposure to full-cycle deployment and integration phases.',
    },
  ],
  [
    {
      title: 'FULL-TIME TRANSITION',
      description:
        'Potential to convert to a permanent deployment engineering role.',
    },
    {
      title: 'SPECIALIZATION',
      description:
        'Become the go-to expert for complex, multi-cloud deployments.',
    },
  ],
  [
    {
      title: 'LEADERSHIP',
      description:
        'Mentor junior integration contractors on large-scale rollouts.',
    },
    {
      title: 'CERTIFICATION',
      description: 'Company-sponsored advanced cloud computing certifications.',
    },
  ],
  [
    {
      title: 'RESEARCH CONTRIBUTION',
      description:
        'Contribute to internal frameworks for automated logic tuning.',
    },
    {
      title: 'SENIOR DATA SCIENTIST',
      description: 'Pathway to leading broader data science initiatives.',
    },
  ],
  [
    {
      title: 'TOOL DEVELOPMENT',
      description:
        'Build internal dashboards and monitoring tools for AI performance.',
    },
    {
      title: 'CONTINUOUS LEARNING',
      description:
        'Access to advanced courses in machine learning and statistics.',
    },
  ],
];

interface OpenPosition {
  id: string;
  title: string;
  displayName: string;
  team: string;
  locationType: string;
  summary: string;
  deliverables: string[];
}

const OPEN_POSITIONS: OpenPosition[] = [
  {
    id: 'operational-audit',
    title: 'OPERATIONAL AUDIT',
    displayName: 'Operational Audit',
    team: 'Engineering',
    locationType: 'San Francisco, CA (Hybrid) / Full-time',
    summary:
      'Deconstruct complex enterprise workflows, benchmark system bottlenecks, and produce deterministic automation audit specifications for high-growth client stacks.',
    deliverables: [
      'Conduct technical stack diagnostics across CRMs, ERPs, and legacy APIs',
      'Quantify latency, manual overhead, and ROI models for automation builds',
      'Co-author production architecture specs with systems architects',
    ],
  },
  {
    id: 'strategy-blueprint',
    title: 'STRATEGY BLUEPRINT',
    displayName: 'Strategy Blueprint',
    team: 'Product Strategy',
    locationType: 'New York, NY (Remote) / Full-time',
    summary:
      'Translate executive operational goals into concrete, multi-phase AI transformation blueprints with clear risk guardrails and measurable yield targets.',
    deliverables: [
      'Design end-to-end AI adoption roadmaps for enterprise stakeholders',
      'Align LLM capabilities and evaluation metrics with business KPIs',
      'Lead scoping workshops and technical discovery sessions',
    ],
  },
  {
    id: 'system-integration',
    title: 'SYSTEM INTEGRATION',
    displayName: 'System Integration',
    team: 'Deployment',
    locationType: 'Austin, TX (On-site) / Contract',
    summary:
      'Engineer resilient middleware, private VPC pipelines, and deterministic API bridges connecting autonomous AI agents directly into mission-critical client environments.',
    deliverables: [
      'Build zero-downtime data ingestion and webhook orchestration layers',
      'Enforce strict security, compliance logging, and role-based access controls',
      'Own production cutovers, observability dashboards, and post-launch tuning',
    ],
  },
  {
    id: 'logic-tuning',
    title: 'LOGIC TUNING',
    displayName: 'Logic Tuning',
    team: 'Data Science',
    locationType: 'London, UK (Remote) / Full-time',
    summary:
      'Develop systematic evaluation harnesses, retrieval architectures, and fine-tuning loops that drive hallucination rates down and precision up across production models.',
    deliverables: [
      'Architect RAG evaluation suites and deterministic prompt pipelines',
      'Optimize model latency, throughput, and inference cost inside private VPCs',
      'Research and deploy automated verification and self-correction loops',
    ],
  },
];

export default function CareersPage() {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectTopic, setConnectTopic] = useState<string | undefined>(undefined);

  // Active Operations accordion & CMS hydration state
  const [positions, setPositions] = useState<OpenPosition[]>(OPEN_POSITIONS);
  const [expandedRoleId, setExpandedRoleId] = useState<string | null>(null);

  // Application form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('Operational Audit');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [submittedPosition, setSubmittedPosition] = useState('Operational Audit');
  const [cvError, setCvError] = useState('');
  const [submitError, setSubmitError] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const formSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    fetch('/api/public/content?type=careers')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.items) && data.items.length > 0) {
          setPositions(data.items);
          setSelectedPosition(data.items[0].displayName);
        }
      })
      .catch(() => {
        // Retain static OPEN_POSITIONS fallback
      });
  }, []);

  useEffect(() => {
    if (showSuccessModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showSuccessModal]);

  const handleOpenConnect = (topic?: string) => {
    setConnectTopic(topic);
    setConnectModalOpen(true);
  };

  const toggleRoleScope = (id: string) => {
    setExpandedRoleId((prev) => (prev === id ? null : id));
  };

  const handleApplyForRole = (displayName: string) => {
    setSelectedPosition(displayName);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFileSelect = (file: File | null) => {
    setCvError('');
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setCvError('File exceeds the 10MB maximum limit.');
      return;
    }
    setCvFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    handleFileSelect(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!cvFile) {
      setCvError('Please upload your CV (PDF, DOC, or DOCX) before submitting.');
      return;
    }

    setIsSubmitting(true);
    setSubmittedPosition(selectedPosition);

    const formData = new FormData();
    formData.append('fullName', fullName);
    formData.append('email', email);
    formData.append('position', selectedPosition);
    formData.append('portfolioUrl', portfolioUrl);
    formData.append('coverNote', coverNote);
    formData.append('sourcePage', '/careers');
    formData.append('cvFile', cvFile);

    try {
      const res = await fetch('/api/public/submit', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || 'Could not submit application. Please try again.');
        return;
      }
      setShowSuccessModal(true);
    } catch {
      setSubmitError('Network error submitting application.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false);
    setFullName('');
    setEmail('');
    setPortfolioUrl('');
    setCvFile(null);
    setCoverNote('');
    setCvError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="careers-page-wrapper">
      {/* Top Navbar */}
      <Navbar
        onOpenConnect={handleOpenConnect}
        onOpenDemo={() => setVideoModalOpen(true)}
      />

      <main>
        {/* SECTION 1: Hero & 01 Operating Environment */}
        <section className="careers-hero-section">
          <div className="container">
            <div data-aos="fade-up" data-aos-duration="600">
              <h1 className="careers-hero-title">
                BUILD THE INFRASTRUCTURE
                <br />
                OF TOMORROW
              </h1>
              <p className="careers-hero-subtitle">
                We do not only hire for culture fit. We hire for operational excellence, rigorous
                logic, and the capacity to architect scale within high-density environments.
              </p>
            </div>

            {/* 01 OPERATING ENVIRONMENT */}
            <div
              className="careers-split-section careers-env-section"
              data-aos="fade-up"
              data-aos-duration="650"
              data-aos-delay="100"
            >
              <div className="careers-split-left">
                <span className="careers-section-num">01</span>
                <h2 className="careers-split-heading">OPERATING ENVIRONMENT</h2>
              </div>

              <div className="careers-split-right careers-env-right">
                <p className="careers-env-intro">
                  PhoennixAI is committed to transforming how enterprises interact with data. We
                  look for individuals who thrive in high-density, low-latency environments,
                  prioritizing structural integrity over conventional comforts.
                </p>

                <div className="careers-env-divider" />

                <div className="careers-principles-grid">
                  {OPERATING_PRINCIPLES.map((item) => (
                    <div key={item.title} className="careers-principle-item">
                      <div className="careers-dot-heading">
                        <span className="careers-olive-dot" />
                        <span>{item.title}</span>
                      </div>
                      <p className="careers-principle-desc">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: 02 Structural Advantages */}
        <section className="careers-advantages-section">
          <div className="container">
            <div
              className="careers-split-section"
              data-aos="fade-up"
              data-aos-duration="650"
            >
              <div className="careers-split-left">
                <span className="careers-section-num">02</span>
                <h2 className="careers-split-heading">STRUCTURAL ADVANTAGES</h2>
                <div className="partners-pill-badge careers-advantages-pill">
                  <span className="dot" />
                  SYSTEM ALLOCATIONS &amp; GROWTH VECTORS
                </div>
              </div>

              <div className="careers-split-right">
                <div className="careers-advantages-table">
                  {STRUCTURAL_ADVANTAGE_ROWS.map(([leftCell, rightCell], rowIdx) => (
                    <div key={rowIdx} className="careers-advantages-row">
                      {/* Left Cell */}
                      <div className="careers-advantage-cell">
                        <div className="careers-dot-heading">
                          <span className="careers-olive-dot" />
                          <span>{leftCell.title}</span>
                        </div>
                        {leftCell.items ? (
                          <ul className="careers-advantage-list">
                            {leftCell.items.map((item) => (
                              <li key={item}>
                                <CornerDownRight
                                  size={14}
                                  strokeWidth={2}
                                  className="careers-list-arrow"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="careers-advantage-desc">{leftCell.description}</p>
                        )}
                      </div>

                      {/* Right Cell */}
                      <div className="careers-advantage-cell">
                        <div className="careers-dot-heading">
                          <span className="careers-olive-dot" />
                          <span>{rightCell.title}</span>
                        </div>
                        {rightCell.items ? (
                          <ul className="careers-advantage-list">
                            {rightCell.items.map((item) => (
                              <li key={item}>
                                <CornerDownRight
                                  size={14}
                                  strokeWidth={2}
                                  className="careers-list-arrow"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="careers-advantage-desc">{rightCell.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Active Operations (Open Positions Table) */}
        <section className="careers-operations-section" id="open-roles">
          <div className="container">
            <div
              className="careers-operations-header"
              data-aos="fade-up"
              data-aos-duration="600"
            >
              <h2 className="careers-operations-title">ACTIVE OPERATIONS</h2>
              <span className="careers-positions-count">
                {positions.length} POSITIONS AVAILABLE
              </span>
            </div>

            <div
              className="careers-ops-table-card"
              data-aos="fade-up"
              data-aos-duration="650"
              data-aos-delay="80"
            >
              <div className="careers-ops-thead">
                <div className="careers-ops-th">POSITION</div>
                <div className="careers-ops-th">TEAM</div>
                <div className="careers-ops-th">LOCATION / TYPE</div>
                <div className="careers-ops-th careers-ops-th-right">ACTION</div>
              </div>

              <div>
                {positions.map((role) => {
                  const isOpen = expandedRoleId === role.id;
                  return (
                    <div key={role.id} className="careers-ops-row-wrap">
                      <div
                        className="careers-ops-row"
                        onClick={() => toggleRoleScope(role.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            toggleRoleScope(role.id);
                          }
                        }}
                        aria-expanded={isOpen}
                      >
                        <div className="careers-ops-position">{role.title}</div>
                        <div className="careers-ops-team">{role.team}</div>
                        <div className="careers-ops-location">{role.locationType}</div>
                        <div className="careers-ops-action">
                          <span className="careers-scope-btn">
                            VIEW SCOPE
                            <ChevronDown
                              size={15}
                              className={`careers-scope-chevron ${isOpen ? 'open' : ''}`}
                            />
                          </span>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="careers-ops-scope-panel">
                          <SafeRichContent html={role.summary} className="careers-scope-summary" />
                          <div className="careers-scope-sublabel">KEY DELIVERABLES</div>
                          <ul className="careers-scope-list">
                            {role.deliverables.map((d) => (
                              <li key={d}>
                                <CornerDownRight
                                  size={14}
                                  strokeWidth={2}
                                  className="careers-list-arrow"
                                />
                                <span>{d}</span>
                              </li>
                            ))}
                          </ul>
                          <button
                            type="button"
                            className="careers-scope-apply-btn"
                            onClick={() => handleApplyForRole(role.displayName)}
                          >
                            APPLY FOR {role.title}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Your Application Form */}
        <section
          className="careers-application-section"
          id="application-form"
          ref={formSectionRef}
        >
          <div className="container">
            <form
              onSubmit={handleSubmit}
              className="careers-application-form"
              data-aos="fade-up"
              data-aos-duration="650"
            >
              <h2 className="careers-app-heading">YOUR APPLICATION</h2>

              <div className="careers-form-row-2">
                <div className="careers-form-group">
                  <label htmlFor="career-full-name" className="careers-form-label">
                    FULL NAME <span className="req">*</span>
                  </label>
                  <input
                    id="career-full-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="careers-input"
                  />
                </div>

                <div className="careers-form-group">
                  <label htmlFor="career-email" className="careers-form-label">
                    EMAIL ADDRESS <span className="req">*</span>
                  </label>
                  <input
                    id="career-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="careers-input"
                  />
                </div>
              </div>

              <div className="careers-form-group">
                <label htmlFor="career-position" className="careers-form-label">
                  POSITION <span className="req">*</span>
                </label>
                <select
                  id="career-position"
                  required
                  value={selectedPosition}
                  onChange={(e) => setSelectedPosition(e.target.value)}
                  className="careers-select"
                >
                  {positions.map((role) => (
                    <option key={role.id} value={role.displayName}>
                      {role.displayName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="careers-form-group">
                <label htmlFor="career-portfolio" className="careers-form-label">
                  PORTFOLIO / LINKEDIN URL <span className="req">*</span>
                </label>
                <input
                  id="career-portfolio"
                  type="url"
                  required
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://"
                  className="careers-input"
                />
              </div>

              <div className="careers-form-group">
                <label htmlFor="career-cv-upload" className="careers-form-label">
                  UPLOAD CV <span className="req">*</span>
                </label>
                <div
                  className={`careers-upload-dropzone ${isDragOver ? 'drag-over' : ''} ${
                    cvFile ? 'has-file' : ''
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                >
                  <input
                    id="career-cv-upload"
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    style={{ display: 'none' }}
                    onChange={(e) => handleFileSelect(e.target.files?.[0] ?? null)}
                  />

                  {cvFile ? (
                    <div className="careers-uploaded-file">
                      <FileText size={22} className="careers-upload-icon" />
                      <div className="careers-uploaded-meta">
                        <span className="careers-uploaded-name">{cvFile.name}</span>
                        <span className="careers-uploaded-size">
                          {(cvFile.size / (1024 * 1024)).toFixed(2)} MB
                        </span>
                      </div>
                      <button
                        type="button"
                        className="careers-remove-file-btn"
                        aria-label="Remove CV"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCvFile(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload size={20} strokeWidth={1.8} className="careers-upload-icon" />
                      <div className="careers-upload-primary">
                        DRAG &amp; DROP / CLICK TO UPLOAD (PDF, DOC...)
                      </div>
                      <div className="careers-upload-secondary">MAX 10MB</div>
                    </>
                  )}
                </div>
                {cvError && <p className="careers-field-error">{cvError}</p>}
              </div>

              <div className="careers-form-group">
                <label htmlFor="career-cover-note" className="careers-form-label">
                  COVER NOTE <span className="req">*</span>
                </label>
                <textarea
                  id="career-cover-note"
                  required
                  rows={5}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Tell us why you're the right person for this role. We read every word."
                  className="careers-textarea"
                />
              </div>

              <div className="careers-form-footer">
                <p className="careers-privacy-note">
                  By submitting you agree to your details
                  <br />
                  being processed per our{' '}
                  <Link href="/privacy-policy" style={{ color: 'inherit' }}>
                    <u>Privacy Policy.</u>
                  </Link>
                </p>

                <div className="careers-submit-col">
                  {submitError && (
                    <p style={{ color: '#9b1c1c', fontSize: '0.85rem', marginBottom: '8px' }}>
                      {submitError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="careers-submit-btn"
                  >
                    {isSubmitting ? 'SUBMITTING...' : 'SUBMIT'}
                  </button> 
                </div>
              </div>
            </form>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer onOpenDemo={() => setVideoModalOpen(true)} />

      {/* Career Application Sent Success Popup (Attachment 5) */}
      {showSuccessModal && (
        <div
          className="modal-overlay"
          onClick={handleCloseSuccessModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="career-success-title"
        >
          <div
            className="modal-content career-success-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="career-success-state">
              <div className="career-success-circle">
                <Check size={30} strokeWidth={2.2} />
              </div>
              <div className="career-success-badge">SUCCESS</div>
              <h2 id="career-success-title" className="career-success-title">
                APPLICATION SENT
              </h2>
              <p className="career-success-desc">
                Thank you for applying for the <strong>{submittedPosition}</strong> position. Our
                team reviews every application and will reach out if your background aligns with
                our engineering and operational needs
              </p>
              <p className="career-success-email">Submitted to admin@phoennixai.com</p>
              <button
                type="button"
                className="career-success-back-btn"
                onClick={handleCloseSuccessModal}
              >
                BACK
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

