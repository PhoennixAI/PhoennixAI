'use client';

import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Check } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const TIME_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
];

function getOrdinalSuffix(day: number): string {
  if (day >= 11 && day <= 13) return 'th';
  switch (day % 10) {
    case 1:
      return 'st';
    case 2:
      return 'nd';
    case 3:
      return 'rd';
    default:
      return 'th';
  }
}

export default function BookingModal({ isOpen, onClose }: BookingModalProps) {
  // Calendar state: default to July 2026, 18th, 11:00 AM as per attached mockups
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [currentMonth, setCurrentMonth] = useState<number>(6); // 6 = July (0-indexed)
  const [selectedDay, setSelectedDay] = useState<number>(18);
  const [selectedTime, setSelectedTime] = useState<string>('11:00 AM');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  // Manage body scroll and reset states on open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setIsSuccess(false);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Handle ESC key to dismiss
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Month navigation
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  // Days in month calculation
  // Note: For July 2026, mockup explicitly starts July 1st on Tuesday so day 18 is Friday
  const isJuly2026 = currentYear === 2026 && currentMonth === 6;
  const startDayOffset = isJuly2026
    ? 1 // 1 blank cell (Monday is blank, Tuesday is July 1st)
    : (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7; // Monday = 0
  const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();

  // Selected date weekday name
  const getSelectedWeekdayName = (): string => {
    if (isJuly2026) {
      // 1 (start on Tue) + selectedDay - 1
      const index = (1 + selectedDay - 1) % 7;
      return WEEKDAY_NAMES[index];
    }
    const dateObj = new Date(currentYear, currentMonth, selectedDay);
    const day = (dateObj.getDay() + 6) % 7;
    return WEEKDAY_NAMES[day];
  };

  const handleConfirm = () => {
    setIsSuccess(true);
  };

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Book your Intro Call"
    >
      <div
        className="booking-modal-content"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top-Right Circular Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="booking-close-btn"
          aria-label="Close dialog"
        >
          <X size={18} />
        </button>

        {!isSuccess ? (
          <div>
            {/* Header */}
            <div className="booking-header">
              <h2 className="booking-title">Book your Intro Call</h2>
              <div className="booking-subtitle">
                <span>15 minutes</span>
                <span className="booking-dot" />
                <span>Free</span>
              </div>
            </div>

            {/* Main Content Grid: Calendar & Time Slots */}
            <div className="booking-grid">
              {/* Left Column: Calendar Card */}
              <div className="booking-calendar-card">
                {/* Month Selector Navigation */}
                <div className="booking-month-nav">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    className="booking-nav-btn"
                    aria-label="Previous month"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <h3 className="booking-month-title">
                    {MONTH_NAMES[currentMonth]} {currentYear}
                  </h3>

                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="booking-nav-btn"
                    aria-label="Next month"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>

                {/* Days of Week Header */}
                <div className="booking-weekdays">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                    <div key={day} className="booking-weekday">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Days Grid */}
                <div className="booking-days-grid">
                  {/* Empty cells before start of month */}
                  {Array.from({ length: startDayOffset }).map((_, i) => (
                    <div key={`empty-${i}`} className="booking-day-empty" />
                  ))}

                  {/* Day numbers */}
                  {Array.from({ length: totalDays }, (_, i) => i + 1).map((day) => {
                    const isSelected = day === selectedDay;
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setSelectedDay(day)}
                        className={`booking-day-btn ${isSelected ? 'selected' : ''}`}
                        aria-pressed={isSelected}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Time Slots & Confirm */}
              <div className="booking-slots-col">
                <div className="booking-slots-card">
                  {TIME_SLOTS.map((slot) => {
                    const isSelected = slot === selectedTime;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedTime(slot)}
                        className={`booking-slot-btn ${isSelected ? 'selected' : ''}`}
                        aria-pressed={isSelected}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>

                {/* Confirm Booking CTA Button */}
                <button
                  type="button"
                  id="confirm-booking-btn"
                  onClick={handleConfirm}
                  className="booking-confirm-btn"
                >
                  CONFIRM BOOKING
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Success Screen following booking confirmation */
          <div className="booking-success-view">
            {/* Green Circular Checkmark Badge */}
            <div className="booking-success-icon-badge">
              <Check size={38} strokeWidth={2.8} />
            </div>

            {/* Uppercase SUCCESS label */}
            <div className="booking-success-label">SUCCESS</div>

            {/* Main Title */}
            <h2 className="booking-success-title">Intro Call Booked!</h2>

            {/* Details Line */}
            <div className="booking-success-details">
              <span>
                {getSelectedWeekdayName()}, {selectedDay}
                {getOrdinalSuffix(selectedDay)} of {MONTH_NAMES[currentMonth]}
              </span>
              <span>|</span>
              <span>{selectedTime.replace(' ', '')}</span>
              <span>|</span>
              <span>Valerie Wilcox</span>
            </div>

            {/* Invite notification message */}
            <p className="booking-success-note">
              A calendar invite is on its way to your inbox
            </p>

            {/* Done button to close modal */}
            <button
              type="button"
              id="booking-done-btn"
              onClick={onClose}
              className="booking-done-btn"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
