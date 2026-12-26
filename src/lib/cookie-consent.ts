export const COOKIE_CONSENT_NAME = 'phoennix_cookie_consent';
export const COOKIE_PREFERENCES_NAME = 'phoennix_cookie_prefs';
export const ANON_VISIT_COOKIE_NAME = 'phoennix_anon_visit';

export type CookieConsentChoice = 'accepted' | 'rejected' | 'custom';

export interface CookiePreferences {
  necessary: true;
  analytics: boolean;
  functional: boolean;
  marketing: boolean;
}

export type OptionalCookiePreferences = Omit<CookiePreferences, 'necessary'>;

const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;
const ANON_VISIT_MAX_AGE_SECONDS = 60 * 30;

/** Reads an exact cookie value by name from `document.cookie`. */
export function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const target = `${encodeURIComponent(name)}=`;
  const parts = document.cookie ? document.cookie.split('; ') : [];
  for (const part of parts) {
    if (part.startsWith(target)) {
      try {
        return decodeURIComponent(part.slice(target.length));
      } catch {
        return part.slice(target.length);
      }
    }
  }
  return null;
}

/** Writes a first-party cookie scoped to `/` with `SameSite=Lax`. */
export function writeCookie(name: string, value: string, maxAgeSeconds: number): void {
  if (typeof document === 'undefined') return;
  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const secureAttr = isHttps ? '; Secure' : '';
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secureAttr}`;
}

/** Deletes a cookie on `/` by setting `Max-Age=0`. */
export function deleteCookie(name: string): void {
  if (typeof document === 'undefined') return;
  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const secureAttr = isHttps ? '; Secure' : '';
  document.cookie = `${encodeURIComponent(name)}=; Path=/; Max-Age=0; SameSite=Lax${secureAttr}`;
}

/** Derives the summary consent choice from granular optional preferences. */
export function deriveConsentChoice(prefs: OptionalCookiePreferences): CookieConsentChoice {
  if (prefs.analytics && prefs.functional && prefs.marketing) return 'accepted';
  if (!prefs.analytics && !prefs.functional && !prefs.marketing) return 'rejected';
  return 'custom';
}

function normalizePreferences(prefs: OptionalCookiePreferences): CookiePreferences {
  return {
    necessary: true,
    analytics: Boolean(prefs.analytics),
    functional: Boolean(prefs.functional),
    marketing: Boolean(prefs.marketing),
  };
}

/** Returns the persisted granular cookie preferences, or `null` when undecided. */
export function getCookiePreferences(): CookiePreferences | null {
  const rawPrefs = readCookie(COOKIE_PREFERENCES_NAME);
  if (rawPrefs) {
    try {
      const parsed = JSON.parse(rawPrefs) as Partial<OptionalCookiePreferences>;
      if (
        parsed &&
        typeof parsed.analytics === 'boolean' &&
        typeof parsed.functional === 'boolean' &&
        typeof parsed.marketing === 'boolean'
      ) {
        return {
          necessary: true,
          analytics: parsed.analytics,
          functional: parsed.functional,
          marketing: parsed.marketing,
        };
      }
    } catch {
      // Fall through to legacy summary consent cookie
    }
  }

  const rawChoice = readCookie(COOKIE_CONSENT_NAME);
  if (rawChoice === 'accepted') {
    return { necessary: true, analytics: true, functional: true, marketing: true };
  }
  if (rawChoice === 'rejected') {
    return { necessary: true, analytics: false, functional: false, marketing: false };
  }
  return null;
}

/** Returns the persisted cookie consent choice, or `null` when undecided. */
export function getCookieConsent(): CookieConsentChoice | null {
  const raw = readCookie(COOKIE_CONSENT_NAME);
  if (raw === 'accepted' || raw === 'rejected' || raw === 'custom') return raw;
  const prefs = getCookiePreferences();
  return prefs ? deriveConsentChoice(prefs) : null;
}

/** Applies side effects matching the user's consent choice or granular preferences. */
export function applyConsentSideEffects(
  input: CookieConsentChoice | OptionalCookiePreferences
): void {
  if (typeof document === 'undefined') return;

  let choice: CookieConsentChoice;
  let prefs: CookiePreferences;

  if (typeof input === 'string') {
    choice = input;
    if (input === 'accepted') {
      prefs = { necessary: true, analytics: true, functional: true, marketing: true };
    } else if (input === 'rejected') {
      prefs = { necessary: true, analytics: false, functional: false, marketing: false };
    } else {
      prefs =
        getCookiePreferences() ?? {
          necessary: true,
          analytics: false,
          functional: false,
          marketing: false,
        };
    }
  } else {
    prefs = normalizePreferences(input);
    choice = deriveConsentChoice(prefs);
  }

  document.documentElement.dataset.cookieConsent = choice;
  document.documentElement.dataset.cookieAnalytics = String(prefs.analytics);
  document.documentElement.dataset.cookieFunctional = String(prefs.functional);
  document.documentElement.dataset.cookieMarketing = String(prefs.marketing);

  if (prefs.analytics) {
    writeCookie(ANON_VISIT_COOKIE_NAME, '1', ANON_VISIT_MAX_AGE_SECONDS);
  } else {
    deleteCookie(ANON_VISIT_COOKIE_NAME);
  }
}

/** Persists granular cookie preferences, applies side effects, and notifies listeners. */
export function setCookiePreferences(prefs: OptionalCookiePreferences): CookiePreferences {
  const normalized = normalizePreferences(prefs);
  const choice = deriveConsentChoice(normalized);

  writeCookie(COOKIE_CONSENT_NAME, choice, CONSENT_MAX_AGE_SECONDS);
  writeCookie(
    COOKIE_PREFERENCES_NAME,
    JSON.stringify({
      analytics: normalized.analytics,
      functional: normalized.functional,
      marketing: normalized.marketing,
    }),
    CONSENT_MAX_AGE_SECONDS
  );
  applyConsentSideEffects(normalized);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('phoennix:cookie-consent', {
        detail: { consent: choice, preferences: normalized },
      })
    );
  }

  return normalized;
}

/** Persists a binary accept/reject cookie preference and notifies listeners. */
export function setCookieConsent(choice: 'accepted' | 'rejected'): void {
  const enabled = choice === 'accepted';
  setCookiePreferences({
    analytics: enabled,
    functional: enabled,
    marketing: enabled,
  });
}

/** Returns true only when the visitor explicitly enabled analytics cookies. */
export function hasAnalyticsConsent(): boolean {
  return getCookiePreferences()?.analytics === true;
}

/** Reopens the cookie preferences UI so a visitor can update their preference. */
export function openCookiePreferences(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('phoennix:open-cookie-banner'));
  }
}
