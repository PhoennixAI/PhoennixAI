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
  // Initialize calendar to tomorrow's date so programmatic Cal.com / Calendly slots are always in the future
  const defaultDate = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d;
  })();
  const [currentYear, setCurrentYear] = useState<number>(defaultDate.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(defaultDate.getMonth());
  const [selectedDay, setSelectedDay] = useState<number>(defaultDate.getDate());
  const [selectedTime, setSelectedTime] = useState<string>('11:00 AM');
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [organizationName, setOrganizationName] = useState<string>('');
  const [bookingError, setBookingError] = useState<string>('');
  const [referenceCode, setReferenceCode] = useState<string>('');
  const [calendarProviderLabel, setCalendarProviderLabel] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [isBooking, setIsBooking] = useState<boolean>(false);

  // Manage body scroll and reset states on open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setIsSuccess(false);
      setBookingError('');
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
    setSelectedDay(1);
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
    setSelectedDay(1);
  };

  // Days in month calculation (Monday = 0)
  const startDayOffset = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7;
  const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
  const safeSelectedDay = Math.min(selectedDay, totalDays);

  // Selected date weekday name
  const getSelectedWeekdayName = (): string => {
    const dateObj = new Date(currentYear, currentMonth, safeSelectedDay);
    const day = (dateObj.getDay() + 6) % 7;
    return WEEKDAY_NAMES[day];
  };

  const computeStartTimeIso = (): string => {
    const [timePart, meridiem] = selectedTime.split(' ');
    const [rawH, rawM] = timePart.split(':').map(Number);
    let hours = rawH;
    if (meridiem === 'PM' && hours < 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;
    const localDate = new Date(currentYear, currentMonth, safeSelectedDay, hours, rawM || 0, 0, 0);
    return localDate.toISOString();
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError('');

    if (!fullName.trim() || !email.trim() || !organizationName.trim()) {
      setBookingError('Please provide your name, work email, and organization name.');
      return;
    }

    setIsBooking(true);
    const dateLabel = `${getSelectedWeekdayName()}, ${safeSelectedDay}${getOrdinalSuffix(safeSelectedDay)} of ${MONTH_NAMES[currentMonth]} ${currentYear}`;
    const timeZone =
      typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'Europe/London';

    try {
      const res = await fetch('/api/public/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'BOOKING',
          sourcePage: typeof window !== 'undefined' ? window.location.pathname : '/',
          fullName: fullName.trim(),
          email: email.trim(),
          organizationName: organizationName.trim(),
          dateLabel,
          timeSlot: selectedTime,
          startTimeIso: computeStartTimeIso(),
          timeZone,
          callType: 'Intro Call (15m)',
          host: 'Valerie Wilcox',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data?.error || 'Could not confirm your booking. Please verify your details.');
        return;
      }
      setReferenceCode(data?.referenceCode || '');
      if (data?.calendarSync?.provider === 'calcom' && data?.calendarSync?.status === 'synced') {
        setCalendarProviderLabel('Confirmed on Cal.com');
      } else if (data?.calendarSync?.provider === 'calendly' && data?.calendarSync?.status === 'synced') {
        setCalendarProviderLabel('Confirmed on Calendly');
      } else {
        setCalendarProviderLabel('');
      }
      setIsSuccess(true);
    } catch {
      setBookingError('Network error while scheduling your call. Please try again.');
    } finally {
      setIsBooking(false);
    }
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
          <form onSubmit={handleConfirm}>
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
                    const isSelected = day === safeSelectedDay;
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
                  type="submit"
                  id="confirm-booking-btn"
                  disabled={isBooking}
                  className="booking-confirm-btn"
                >
                  {isBooking ? 'CONFIRMING...' : 'CONFIRM BOOKING'}
                </button>
              </div>
            </div>

            {/* Attendee Contact Details Card */}
            {/* lets review this */}
            {/* <div className="booking-attendee-card">
              <div className="booking-attendee-grid">
                <div className="booking-field">
                  <label htmlFor="booking-full-name" className="booking-field-label">
                    FULL NAME *
                  </label>
                  <input
                    id="booking-full-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Jane Doe"
                    className="booking-field-input"
                  />
                </div>

                <div className="booking-field">
                  <label htmlFor="booking-email" className="booking-field-label">
                    WORK EMAIL *
                  </label>
                  <input
                    id="booking-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jane@company.com"
                    className="booking-field-input"
                  />
                </div>

                <div className="booking-field">
                  <label htmlFor="booking-org" className="booking-field-label">
                    ORGANIZATION NAME *
                  </label>
                  <input
                    id="booking-org"
                    type="text"
                    required
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="Acme Logistics Ltd"
                    className="booking-field-input"
                  />
                </div>
              </div>

              {bookingError && (
                <div role="alert" className="booking-error-note">
                  {bookingError}
                </div>
              )}
            </div> */}
          </form>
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
                {getSelectedWeekdayName()}, {safeSelectedDay}
                {getOrdinalSuffix(safeSelectedDay)} of {MONTH_NAMES[currentMonth]}
              </span>
              <span>|</span>
              <span>{selectedTime.replace(' ', '')}</span>
              <span>|</span>
              <span>{organizationName}</span>
            </div>

            {/* Invite notification message */}
            <p className="booking-success-note">
              A calendar invite for <strong>{fullName}</strong> is on its way to{' '}
              <strong>{email}</strong>
              {calendarProviderLabel ? ` (${calendarProviderLabel})` : ''}
              {referenceCode ? ` · Ref: ${referenceCode}` : ''}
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
