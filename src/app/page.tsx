'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import MetricsRibbon from '@/components/MetricsRibbon';
import CoreCapabilities from '@/components/CoreCapabilities';
import IntegrationProtocol from '@/components/IntegrationProtocol';
import CtaSection from '@/components/CtaSection';
import Footer from '@/components/Footer';
import VideoModal from '@/components/VideoModal';
import BookingModal from '@/components/BookingModal';
import ConnectModal from '@/components/ConnectModal';

export default function HomePage() {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navigation */}
      <Navbar
        onOpenConnect={() => setConnectModalOpen(true)}
        onOpenDemo={() => setVideoModalOpen(true)}
      />

      <main style={{ flex: 1 }}>
        {/* Hero Section with Operational Intelligence & Operations Control HUD */}
        <Hero
          onOpenBooking={() => setBookingModalOpen(true)}
          onOpenDemo={() => setVideoModalOpen(true)}
        />

        {/* 99.9% / 10X+ / 24/7 Metrics Banner */}
        <MetricsRibbon />

        {/* Core Capabilities (Strategy, Intelligent Workflows, Custom LLM, Data Intelligence) */}
        <CoreCapabilities />

        {/* Our Integration Protocol (4-stage Deployment Framework) */}
        <IntegrationProtocol />

        {/* Call To Action Banner */}
        <CtaSection onOpenBooking={() => setBookingModalOpen(true)} />
      </main>

      {/* Comprehensive Footer */}
      <Footer onOpenDemo={() => setVideoModalOpen(true)} />

      {/* Interactive Modals */}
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
        onClose={() => setConnectModalOpen(false)}
      />
    </div>
  );
}
