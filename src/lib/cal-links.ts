/**
 * External Cal.com scheduling & PhoennixAI Academy URLs.
 * Override in `.env` / deployment environment variables to point to custom Cal.com slugs.
 */
const DEFAULT_CAL_BASE = (
  process.env.NEXT_PUBLIC_CAL_URL?.trim() || 'https://cal.com/phoennix-ai-team'
).replace(/\/+$/, '');

export const CAL_INTRO_CALL_URL =
  process.env.NEXT_PUBLIC_CAL_INTRO_URL?.trim() || `${DEFAULT_CAL_BASE}/15min`;

export const CAL_DISCOVERY_SESSION_URL =
  process.env.NEXT_PUBLIC_CAL_DISCOVERY_URL?.trim() || `${DEFAULT_CAL_BASE}/30min`;

export const ACADEMY_URL =
  process.env.NEXT_PUBLIC_ACADEMY_URL?.trim() ||
  'https://phoennixai-academy.vercel.app/';
