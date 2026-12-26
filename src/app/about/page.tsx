'use client';

import React, { useState, useEffect } from 'react';
import { DEFAULT_SITE_SETTINGS } from '@/lib/site-settings';
import { ACADEMY_URL } from '@/lib/cal-links';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ConnectModal from '@/components/ConnectModal';
import VideoModal from '@/components/VideoModal';
import { ScanEye, Rocket, ArrowRight, Check } from 'lucide-react';

const HOW_WE_WORK_STEPS = [
  {
    num: '01',
    title: 'Discover & Design',
    description:
      'We start by mapping your processes, systems, and constraints. We then design AI agents, automations, or SaaS products focused on real goals and users rather than generic templates.',
  },
  {
    num: '02',
    title: 'Build & Deploy',
    description:
      'We leverage modern AI and cloud platforms to build, integrate, and ship production-ready systems. Every solution includes clear observability, documentation, and embedded security.',
  },
  {
    num: '03',
    title: 'Enable & Evolve',
    description:
      'We train your teams and can involve Phoennix AI Academy apprentices. We iterate based on real usage to ensure your systems stay aligned with your organisation as it grows.',
  },
];

const VALUES_IN_PRACTICE = [
  {
    title: 'Excellence',
    description:
      'We hold our work to a high bar, from architecture to UX, so systems are stable, secure, and pleasant to use.',
  },
  {
    title: 'Integrity',
    description:
      'We are transparent about trade-offs, data use, and AI limitations, helping leaders make decisions they can stand behind.',
  },
  {
    title: 'Impact',
    description:
      'We measure success by the problems solved: time saved, errors reduced, capacity created, and lives made easier.',
  },
  {
    title: 'Trust',
    description:
      'We treat data, talent, and technology as resources entrusted to us, not just tools to be exploited.',
  },
];

export default function AboutPage() {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectTopic, setConnectTopic] = useState<string | undefined>(undefined);

  // Next Steps Contact Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [enquiryType, setEnquiryType] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [contactEmail, setContactEmail] = useState(DEFAULT_SITE_SETTINGS.contactEmail);

  useEffect(() => {
    fetch('/api/public/content?type=site-settings')
      .then((res) => res.json())
      .then((data) => {
        if (data?.settings?.contactEmail) {
          setContactEmail(data.settings.contactEmail);
        }
      })
      .catch(() => {});
  }, []);

  const handleOpenConnect = (topic?: string) => {
    setConnectTopic(topic);
    setConnectModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/public/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'CONTACT',
          sourcePage: '/about',
          fullName,
          email,
          enquiryType,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || 'Could not send message. Please try again.');
        return;
      }
      setIsSent(true);
    } catch {
      setSubmitError('Network error sending message.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setIsSent(false);
    setFullName('');
    setEmail('');
    setEnquiryType('');
    setMessage('');
  };

  return (
    <div className="about-page-wrapper">
      {/* Top Navbar */}
      <Navbar
        onOpenConnect={handleOpenConnect}
        onOpenDemo={() => setVideoModalOpen(true)}
      />

      <main>
        {/* SECTION 1: Hero + Vision & Mission (Attachment 1) */}
        <section className="about-hero-section">
          <div className="container">
            <div className="about-hero-grid">
              {/* Left Copy & Buttons */}
              <div data-aos="fade-up" data-aos-duration="600">
                <div className="partners-pill-badge">
                  <span className="dot" />
                  WHO WE ARE
                </div>

                <h1 className="about-hero-title">About Phoennix AI</h1>

                <p className="about-hero-desc">
                 We are a software and automation company building the foundational platforms 
                 that power modern organisations. By combining intelligent AI agents, modular 
                 SaaS architecture, and cloud-native engineering, we deliver end-to-end solutions 
                 that help teams operate effectively, accelerate discovery, and scale across healthcare, 
                 education, gaming, and research.
                </p>

                <div className="about-hero-actions">
                  <Link href="/teams" className="about-btn-primary">
                    MEET THE TEAM
                  </Link>
                </div>
              </div>

              {/* Right Team Photo */}
              <div
                className="about-hero-media"
                data-aos="fade-left"
                data-aos-duration="700"
                data-aos-delay="120"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/4aab6c8d58067ba737eb712f3c3b937608b12580.jpg"
                  alt="Phoennix AI engineering team collaborating"
                  className="about-hero-img"
                />
              </div>
            </div>

            {/* Vision & Mission Cards */}
            <div className="about-vm-grid">
              {/* Vision */}
              <div
                className="partners-overview-card"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="100"
              >
                <div className="partners-icon-panel panel-values">
                  <div className="partners-icon-circle">
                    <ScanEye size={22} strokeWidth={1.9} />
                  </div>
                </div>
                <div className="partners-overview-body">
                  <h2 className="about-vm-title">Vision</h2>
                  <p className="partners-overview-desc">
                    To power the next era of intelligent operations, 
                    building the foundational AI platforms that enable 
                    organisations across healthcare, education, gaming, 
                    and research to solve their hardest challenges and 
                    operate at peak potential.
                  </p>
                </div>
              </div>

              {/* Mission */}
              <div
                className="partners-overview-card"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="180"
              >
                <div className="partners-icon-panel panel-alignment">
                  <div className="partners-icon-circle">
                    <Rocket size={22} strokeWidth={1.9} />
                  </div>
                </div>
                <div className="partners-overview-body">
                  <h2 className="about-vm-title">Mission</h2>
                  <p className="partners-overview-desc">
                    We build end-to-end AI platforms, intelligent agents, 
                    and custom software that simplify complex operations and 
                    help organisations run effectively. Grounded in technical excellence, 
                    ethical AI, and continuous innovation, we turn ambitious ideas into 
                    scalable, high-performance systems that create lasting impact.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
         {/* SECTION 3: Values in Practice (Attachment 2 Bottom) */}
        <section className="about-values-section">
          <div className="container">
            <div data-aos="fade-up" data-aos-duration="600">
              <div className="partners-pill-badge">
                <span className="dot" />
                VALUES IN PRACTICE
              </div>
            </div>

            <div className="about-values-grid">
              {VALUES_IN_PRACTICE.map((val, idx) => (
                <div
                  key={val.title}
                  className="about-value-item"
                  data-aos="fade-up"
                  data-aos-duration="600"
                  data-aos-delay={idx * 70}
                >
                  <h3 className="about-value-title">{val.title}</h3>
                  <p className="about-value-desc">{val.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* SECTION 2: How Phoennix AI Works with You (Attachment 2 Top) */}
        <section className="about-works-section">
          <div className="container">
            <h2
              className="about-works-title"
              data-aos="fade-up"
              data-aos-duration="600"
            >
              How We Work With You
            </h2>

            <div className="about-works-grid">
              {HOW_WE_WORK_STEPS.map((step, idx) => (
                <div
                  key={step.num}
                  className="about-works-col"
                  data-aos="fade-up"
                  data-aos-duration="600"
                  data-aos-delay={idx * 90}
                >
                  <div className="about-works-num">{step.num}</div>
                  <h3 className="about-works-step-title">{step.title}</h3>
                  <p className="about-works-step-desc">{step.description}</p>
                </div>
              ))}
            </div>

            <div className="about-works-divider" />

            <div
              className="about-works-stats"
              data-aos="fade-up"
              data-aos-duration="600"
            >
              <div className="about-works-stat">
                <span className="about-stat-val">8+</span>
                <span className="about-stat-label">
                  organisations served across government, education, and business
                </span>
              </div>
              <div className="about-works-stat">
                <span className="about-stat-val">5+</span>
                <span className="about-stat-label">long-term partnerships</span>
              </div>
            </div>
          </div>
        </section>

       

        {/* SECTION 4: One Partner for AI & SaaS (Attachment 3 Top) */}
        {/* <section className="about-lifecycle-section">
          <div className="container">
            <div className="about-lifecycle-grid" data-aos="fade-up" data-aos-duration="650">
              <div>
                <div className="about-olive-eyebrow">ONE PARTNER FOR AI &amp; SAAS</div>
                <h2 className="about-lifecycle-title">
                  A single partner for the entire lifecycle.
                </h2>
              </div>

              <div className="about-lifecycle-copy">
                <p>
                  Phoennix AI delivers AI agents, automation workflows, and SaaS products that
                  transform fragmented processes into connected systems. We act as a single
                  partner capable of managing the entire lifecycle from strategy and build to
                  enablement, eliminating the need for multiple vendors.
                </p>
                <p>
                  Where needed, we collaborate with Phoennix AI Academy to provide apprenticeship
                  and training programmes so your teams and future talent can operate and extend
                  the systems we deliver.
                </p>
              </div>
            </div>
          </div>
        </section> */}

        {/* SECTION 5: From Automation to Full Products (Attachment 3 Bottom) */}
        {/* <section className="about-ecosystems-section">
          <div className="container">
            <div data-aos="fade-up" data-aos-duration="600">
              <div className="partners-pill-badge">
                <span className="dot" />
                INTEGRATED ECOSYSTEMS
              </div>
              <h2 className="about-ecosystems-title">From Automation to Full Products</h2>
            </div>

            <div className="about-ecosystems-split">
              <p
                className="about-ecosystems-desc"
                data-aos="fade-up"
                data-aos-duration="600"
              >
                We build comprehensive digital ecosystems rather than isolated scripts. Our
                Partner approach ensures every automation agent and SaaS platform integrates
                seamlessly with your existing infrastructure.
              </p>

              <div
                className="about-ecosystems-media"
                data-aos="fade-left"
                data-aos-duration="700"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {/* <img
                  src="/df74d4de71b8c265b56fddeba9cd32221fafbc9e.png"
                  alt="Integrated AI ecosystem and SaaS product architecture"
                  className="about-ecosystems-img"
                />
              </div>
            </div>

            <div className="about-ecosystems-cards">
              <div
                className="about-eco-card"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="80"
              >
                <h3 className="about-eco-card-title">Modular Architecture</h3>
                <p className="about-eco-card-desc">
                  Systems built to grow. Add modules, users, and capabilities without rewriting
                  the core.
                </p>
              </div>

              <div
                className="about-eco-card"
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="160"
              >
                <h3 className="about-eco-card-title">Seamless Integration</h3>
                <p className="about-eco-card-desc">
                  Connects with your CRM, databases, and third-party APIs from day one.
                </p>
              </div>
            </div>
          </div>
        </section> */} 

        {/* SECTION 6: Next Steps / Send a Message (Attachment 4) */}
        {/* <section className="about-next-section" id="next-steps">
          <div className="container">
            <div className="about-next-grid"> */}
              {/* Left Column */}
              {/* <div data-aos="fade-up" data-aos-duration="600">
                <div className="partners-pill-badge">
                  <span className="dot" />
                  NEXT STEPS
                </div>

                <h2 className="about-next-title">
                  Let&apos;s make the next decision a clear one.
                </h2>

                <p className="about-next-desc">
                  Tell us what you are trying to change, where the current process breaks down,
                  and what success would mean for your team. We will start with the problem and
                  work forward from there.
                </p>

                <div className="about-next-divider" />

                <div className="about-olive-eyebrow">PRESS ENQUIRIES</div>
                <p className="about-press-text">
                  Media kit and press assets available on request.{' '}
                  <a href={`mailto:${contactEmail}`} className="about-press-link">
                    {contactEmail}
                  </a>
                </p>
              </div> */}

              {/* Right Column: Send a Message Form Card */}
              {/* <div
                className="about-form-card"
                data-aos="fade-up"
                data-aos-duration="650"
                data-aos-delay="100"
              >
                {isSent ? (
                  <div className="about-form-success">
                    <div className="partner-success-circle">
                      <Check size={28} strokeWidth={2.4} />
                    </div>
                    <div className="partner-success-badge">SUCCESS</div>
                    <h3 className="about-form-success-title">MESSAGE SENT</h3>
                    <p className="about-form-success-desc">
                      Thank you for reaching out. Our team has received your enquiry and will
                      respond within 1 business day.
                    </p>
                    <button
                      type="button"
                      className="about-send-btn"
                      onClick={handleResetForm}
                    >
                      SEND ANOTHER MESSAGE
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleFormSubmit} className="about-contact-form">
                    <div className="about-form-eyebrow">SEND A MESSAGE</div>

                    <div className="about-form-row-2">
                      <div className="about-form-group">
                        <label htmlFor="about-full-name" className="about-form-label">
                          FULL NAME <span className="req-olive">*</span>
                        </label>
                        <input
                          id="about-full-name"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Your name"
                          className="about-input"
                        />
                      </div>

                      <div className="about-form-group">
                        <label htmlFor="about-email" className="about-form-label">
                          EMAIL <span className="req-olive">*</span>
                        </label>
                        <input
                          id="about-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="about-input"
                        />
                      </div>
                    </div>

                    <div className="about-form-group">
                      <label htmlFor="about-enquiry-type" className="about-form-label">
                        ENQUIRY TYPE <span className="req-olive">*</span>
                      </label>
                      <select
                        id="about-enquiry-type"
                        required
                        value={enquiryType}
                        onChange={(e) => setEnquiryType(e.target.value)}
                        className="about-select"
                      >
                        <option value="">Select enquiry type</option>
                        <option value="AI Automation & Workflows">
                          AI Automation &amp; Workflows
                        </option>
                        <option value="Custom SaaS Product">Custom SaaS Product</option>
                        <option value="Enterprise Strategy Audit">
                          Enterprise Strategy Audit
                        </option>
                        <option value="Partnership Enquiry">Partnership Enquiry</option>
                        <option value="Press & Media">Press &amp; Media</option>
                        <option value="General Enquiry">General Enquiry</option>
                      </select>
                    </div>

                    <div className="about-form-group">
                      <label htmlFor="about-message" className="about-form-label">
                        MESSAGE <span className="req-olive">*</span>
                      </label>
                      <textarea
                        id="about-message"
                        required
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="How can we help?"
                        className="about-textarea"
                      />
                    </div>

                    {submitError && (
                      <p style={{ color: '#9b1c1c', fontSize: '0.86rem', margin: '0 0 10px 0' }}>
                        {submitError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="about-send-btn"
                    >
                      {isSubmitting ? (
                        'SENDING...'
                      ) : (
                        <>
                          Submit <ArrowRight size={14} />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section> */}

        {/* SECTION 7: PhoennixAI Academy CTA Banner */}
        <section className="site-cta-banner-section">
          <div className="container">
            <div className="partner-cta-card" data-aos="fade-up" data-aos-duration="700">
              <div className="partner-cta-content">
                <div className="partners-pill-badge about-academy-pill">
                  <span className="dot" />
                  PHOENNIXAI ACADEMY
                </div>
                <h2 className="partner-cta-title">Want to learn how we build?</h2>
                <p className="partner-cta-subtitle">
                  Our Academy is where we teach the systems and workflows behind our own agents,
                  so you can run them for yourself.
                </p>
                <a
                  href={ACADEMY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="partner-cta-btn"
                >
                  Explore Site
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer onOpenDemo={() => setVideoModalOpen(true)} />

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

