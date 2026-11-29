export interface CalendarBookingInput {
  fullName: string;
  email: string;
  organizationName: string;
  dateLabel: string;
  timeSlot: string;
  startTimeIso?: string;
  timeZone?: string;
  callType?: string;
  referenceCode: string;
}

export interface CalendarSyncResult {
  provider: 'calcom' | 'calendly' | 'local_only';
  status: 'synced' | 'fallback' | 'failed';
  externalBookingId?: string;
  externalUrl?: string;
  message: string;
}

function buildIsoStart(dateLabel: string, timeSlot: string, startTimeIso?: string): string {
  if (startTimeIso) {
    const parsed = new Date(startTimeIso);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }
  const fallback = new Date(Date.now() + 24 * 60 * 60 * 1000);
  fallback.setUTCHours(11, 0, 0, 0);
  return fallback.toISOString();
}

/**
 * Programmatically submits a booking request to Cal.com (v2 API) or Calendly (Scheduling API)
 * based on server environment configuration, falling back cleanly when unconfigured locally.
 */
export async function syncBookingToExternalCalendar(
  input: CalendarBookingInput
): Promise<CalendarSyncResult> {
  const configuredProvider = process.env.CALENDAR_PROVIDER?.trim().toLowerCase();
  const calComKey = process.env.CALCOM_API_KEY?.trim();
  const calComEventTypeId = process.env.CALCOM_EVENT_TYPE_ID?.trim();
  const calComUsername = process.env.CALCOM_USERNAME?.trim();
  const calComEventSlug = process.env.CALCOM_EVENT_TYPE_SLUG?.trim();

  const calendlyToken = process.env.CALENDLY_API_TOKEN?.trim();
  const calendlyEventUri = process.env.CALENDLY_EVENT_TYPE_URI?.trim();

  const startIso = buildIsoStart(input.dateLabel, input.timeSlot, input.startTimeIso);
  const timeZone = input.timeZone?.trim() || 'Europe/London';

  const useCalCom =
    configuredProvider === 'calcom' ||
    (!configuredProvider && Boolean(calComKey && (calComEventTypeId || (calComUsername && calComEventSlug))));

  const useCalendly =
    !useCalCom &&
    (configuredProvider === 'calendly' ||
      (!configuredProvider && Boolean(calendlyToken && calendlyEventUri)));

  if (useCalCom && calComKey) {
    try {
      const payload: Record<string, unknown> = {
        start: startIso,
        attendee: {
          name: input.fullName,
          email: input.email,
          timeZone,
          language: 'en',
        },
        metadata: {
          organizationName: input.organizationName,
          referenceCode: input.referenceCode,
          callType: input.callType || 'Intro Call (15m)',
        },
      };

      if (calComEventTypeId && Number.isFinite(Number(calComEventTypeId))) {
        payload.eventTypeId = Number(calComEventTypeId);
      } else if (calComUsername && calComEventSlug) {
        payload.eventTypeSlug = calComEventSlug;
        payload.username = calComUsername;
      }

      const res = await fetch('https://api.cal.com/v2/bookings', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${calComKey}`,
          'Content-Type': 'application/json',
          'cal-api-version': '2024-08-13',
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        console.warn('[Calendar:Cal.com] Sync rejected:', res.status, data);
        return {
          provider: 'calcom',
          status: 'failed',
          message:
            (data && typeof data === 'object' && 'error' in data
              ? JSON.stringify(data.error)
              : null) || `Cal.com returned HTTP ${res.status}`,
        };
      }

      const bookingData = data?.data ?? data;
      const uid = bookingData?.uid || (bookingData?.id ? String(bookingData.id) : undefined);
      return {
        provider: 'calcom',
        status: 'synced',
        externalBookingId: uid,
        externalUrl: uid ? `https://app.cal.com/booking/${uid}` : undefined,
        message: 'Programmatically scheduled on Cal.com.',
      };
    } catch (err) {
      console.warn('[Calendar:Cal.com] Request failed:', err);
      return {
        provider: 'calcom',
        status: 'failed',
        message: err instanceof Error ? err.message : 'Cal.com request failed.',
      };
    }
  }

  if (useCalendly && calendlyToken && calendlyEventUri) {
    try {
      const payload = {
        event_type: calendlyEventUri,
        start_time: startIso,
        invitee: {
          name: input.fullName,
          email: input.email,
          timezone: timeZone,
        },
      };

      const res = await fetch('https://api.calendly.com/invitees', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${calendlyToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        console.warn('[Calendar:Calendly] Sync rejected:', res.status, data);
        return {
          provider: 'calendly',
          status: 'failed',
          message: data?.message || `Calendly returned HTTP ${res.status}`,
        };
      }

      const resource = data?.resource ?? data;
      return {
        provider: 'calendly',
        status: 'synced',
        externalBookingId: resource?.uri || resource?.scheduled_event,
        externalUrl: resource?.cancel_url || resource?.reschedule_url,
        message: 'Programmatically scheduled on Calendly.',
      };
    } catch (err) {
      console.warn('[Calendar:Calendly] Request failed:', err);
      return {
        provider: 'calendly',
        status: 'failed',
        message: err instanceof Error ? err.message : 'Calendly request failed.',
      };
    }
  }

  console.info(
    `[DEV CALENDAR FALLBACK] Intro Call (${input.referenceCode}) for ${input.fullName} <${input.email}> @ ${input.organizationName} scheduled at ${startIso} (${timeZone})`
  );

  return {
    provider: 'local_only',
    status: 'fallback',
    message:
      'Recorded in CMS database (configure CALCOM_API_KEY or CALENDLY_API_TOKEN in .env to enable live external sync).',
  };
}

