'use client';

import React from 'react';
import BookingModal from '@/components/BookingModal';

interface ConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: string;
}

export default function ConnectModal({ isOpen, onClose }: ConnectModalProps) {
  return <BookingModal isOpen={isOpen} onClose={onClose} />;
}
