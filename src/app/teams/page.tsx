'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronUp, Mail } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ConnectModal from '@/components/ConnectModal';
import VideoModal from '@/components/VideoModal';
import { DEFAULT_TEAM_MEMBERS, type TeamMemberItem } from '@/data/teamMembers';

export default function TeamsPage() {
  const [members, setMembers] = useState<TeamMemberItem[]>(DEFAULT_TEAM_MEMBERS);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectTopic, setConnectTopic] = useState<string | undefined>(undefined);

  useEffect(() => {
    fetch('/api/public/content?type=team')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.items)) {
          setMembers(data.items);
        }
      })
      .catch(() => {
        // Retain static default team members fallback
      });
  }, []);

  const handleOpenConnect = (topic?: string) => {
    setConnectTopic(topic);
    setConnectModalOpen(true);
  };

  return (
    <div className="teams-page-wrapper">
      <Navbar
        onOpenConnect={handleOpenConnect}
        onOpenDemo={() => setVideoModalOpen(true)}
      />

      <main>
        {/* Hero Banner */}
        <section className="teams-hero-section" aria-labelledby="teams-hero-title">
          <Image
            src="/assets/Hero banner.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="teams-hero-bg-img"
            aria-hidden="true"
          />
          <div className="teams-hero-overlay" aria-hidden="true" />

          <div className="container teams-hero-content">
            <div data-aos="fade-up" data-aos-duration="600">
              <div className="teams-pill-badge">
                <span className="dot" />
                OUR ARCHITECTS
              </div>

              <h1 id="teams-hero-title" className="teams-hero-title">
                Meet The Team
              </h1>

              <p className="teams-hero-desc">
                Engineers, designers and operators building AI-powered operating systems for modern
                organisations. A small, senior team, accountable for every workflow we automate.
              </p>
            </div>
          </div>
        </section>

        {/* Team Members Grid */}
        <section className="teams-grid-section" aria-label="Team members">
          <div className="container">
            <div className="teams-grid">
              {members.map((member, idx) => {
                const isExpanded = expandedId === member.id;
                const isExternalUrl =
                  member.imageUrl.startsWith('http://') || member.imageUrl.startsWith('https://');
                return (
                  <article
                    key={member.id}
                    className="team-card"
                    data-aos="fade-up"
                    data-aos-duration="600"
                    data-aos-delay={idx * 70}
                  >
                    <Image
                      src={member.imageUrl}
                      alt={`${member.name} — ${member.role}`}
                      fill
                      unoptimized={isExternalUrl}
                      sizes="(max-width: 600px) 100vw, (max-width: 960px) 50vw, 380px"
                      className="team-card-photo"
                    />

                    <div
                      className="team-card-plate"
                      data-expanded={isExpanded ? 'true' : 'false'}
                      tabIndex={0}
                      role="region"
                      aria-label={`${member.name} details`}
                      onClick={() =>
                        setExpandedId((prev) => (prev === member.id ? null : member.id))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setExpandedId((prev) => (prev === member.id ? null : member.id));
                        } else if (e.key === 'Escape') {
                          setExpandedId(null);
                        }
                      }}
                    >
                      <div className="team-card-plate-head">
                        <div>
                          <h2 className="team-card-name" style={{fontFamily: 'Agdasima'}}>{member.name}</h2>
                          <p className="team-card-role">{member.role}</p>
                        </div>
                        
                      </div>

                      <div className="team-card-details-wrap">
                        <div className="team-card-details-inner">
                          <div className="team-card-details-divider" />
                          {member.specialty && (
                            <div className="team-card-specialty">{member.specialty}</div>
                          )}
                          <p className="team-card-bio">{member.bio}</p>

                          {(member.linkedinUrl || member.email) && (
                            <div className="team-card-links">
                              {member.linkedinUrl && (
                                <a
                                  href={member.linkedinUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="team-card-link"
                                  aria-label={`${member.name} on LinkedIn`}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <svg
                                    width="13"
                                    height="13"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                  >
                                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                                    <rect width="4" height="12" x="2" y="9" />
                                    <circle cx="4" cy="4" r="2" />
                                  </svg>
                                  <span>LinkedIn</span>
                                </a>
                              )}
                              {member.email && (
                                <a
                                  href={`mailto:${member.email}`}
                                  className="team-card-link"
                                  aria-label={`Email ${member.name}`}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <Mail size={13} aria-hidden="true" />
                                  <span>Email</span>
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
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
