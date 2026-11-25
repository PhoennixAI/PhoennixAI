export const LEGAL_SLUGS = [
  'terms-and-conditions',
  'privacy-policy',
  'cookie-policy',
  'product-security',
] as const;

export type LegalSlug = (typeof LEGAL_SLUGS)[number];

export interface LegalDocumentItem {
  slug: LegalSlug;
  title: string;
  eyebrow: string;
  summary: string;
  effectiveDate: string;
  version: string;
  contentHtml: string;
  isPublished: boolean;
  updatedAt?: string;
}

export const LEGAL_ROUTE_MAP: Record<LegalSlug, string> = {
  'terms-and-conditions': '/terms-and-conditions',
  'privacy-policy': '/privacy-policy',
  'cookie-policy': '/cookie-policy',
  'product-security': '/product-security',
};

export function isLegalSlug(value: string): value is LegalSlug {
  return (LEGAL_SLUGS as readonly string[]).includes(value);
}

export const DEFAULT_LEGAL_DOCUMENTS: LegalDocumentItem[] = [
  {
    slug: 'terms-and-conditions',
    title: 'Terms & Conditions',
    eyebrow: 'COMMERCIAL & SERVICE TERMS',
    summary:
      'Governing terms for accessing PhoennixAI websites, evaluation sandboxes, advisory engagements, and bespoke automation deliveries.',
    effectiveDate: '1 January 2026',
    version: 'v2.1',
    isPublished: true,
    contentHtml: `
<h2>1. Acceptance of Terms</h2>
<p>These Terms &amp; Conditions govern your use of the PhoennixAI website, interactive sandboxes (Solutions Hub), documentation, and any commercial advisory, custom engineering, or software licensing engagement entered into with <strong>PhoennixAI Ltd</strong> (registered at 58 Peregrine Road, Ilford, England, IG6 3SZ).</p>

<h2>2. Scope of Services &amp; Proposals</h2>
<ul>
  <li><strong>Advisory &amp; Scoped Delivery:</strong> Custom AI automation workflows, custom LLM integrations, and white-label software deployments are governed by a mutually signed Statement of Work (SOW) and Master Services Agreement (MSA).</li>
  <li><strong>Indicative Pricing:</strong> Figures published on our Services pages are starting guidelines for budgeting. Final commercial terms are fixed following technical discovery.</li>
  <li><strong>Solutions Hub Sandboxes:</strong> Interactive environments such as the AI Customer Helpdesk and AI Cost Optimiser are provided for demonstration and architectural evaluation only.</li>
</ul>

<h2>3. Intellectual Property Rights</h2>
<p>Unless explicitly transferred in an executed SOW, PhoennixAI retains all intellectual property rights in its pre-existing frameworks, orchestrator cores, UI systems, and reusable white-label accelerators. Client-specific workflow blueprints, custom training datasets, and bespoke integrations created solely for your organisation are licensed or assigned strictly per your commercial contract.</p>

<h2>4. Acceptable Use</h2>
<p>You agree not to probe, reverse-engineer, scrape, overload, or bypass authentication or rate-limiting controls on any PhoennixAI property, nor to submit unlawful, malicious, or third-party confidential materials into public evaluation forms or sandboxes.</p>

<h2>5. Confidentiality &amp; Warranties</h2>
<p>Both parties agree to protect confidential technical and commercial information disclosed during discovery calls and architecture reviews. Public website content and demonstration sandboxes are provided on an "as-is" basis without implied warranties of uninterrupted availability.</p>

<h2>6. Governing Law &amp; Jurisdiction</h2>
<p>These Terms &amp; Conditions are governed by the laws of England and Wales, and any disputes shall be subject to the exclusive jurisdiction of the courts of England and Wales. For contractual notices, contact <a href="mailto:info@phoennixai.com">info@phoennixai.com</a>.</p>
    `.trim(),
  },
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    eyebrow: 'UK GDPR & DATA STEWARDSHIP',
    summary:
      'How PhoennixAI collects, stores, processes, and safeguards personal information across contact forms, bookings, careers, and newsletter dispatches.',
    effectiveDate: '1 January 2026',
    version: 'v2.0',
    isPublished: true,
    contentHtml: `
<h2>1. Data Controller Identity</h2>
<p>PhoennixAI Ltd (58 Peregrine Road, Ilford, England, IG6 3SZ) acts as the Data Controller for personal information collected via our website, consultation scheduling, recruitment portal, and subscriber communications. Reach our privacy team at <a href="mailto:info@phoennixai.com">info@phoennixai.com</a>.</p>

<h2>2. Information We Collect</h2>
<ul>
  <li><strong>Enquiry &amp; Booking Data:</strong> Full name, work email address, organisation name, selected consultation window, and project context submitted via Intro Call bookings, Let&apos;s Connect, About Us messages, Partnership applications, and White-Label requests.</li>
  <li><strong>Recruitment Data:</strong> Candidate contact details, portfolio URLs, cover notes, and uploaded CV documents (PDF/DOC/DOCX) submitted via Careers.</li>
  <li><strong>Subscriber Lists:</strong> Email addresses provided to receive Engineering Blog &amp; Research updates.</li>
  <li><strong>Security &amp; Audit Telemetry:</strong> Transient IP addresses and browser user-agent strings logged to mitigate abuse, spam, and brute-force attacks.</li>
</ul>

<h2>3. Lawful Basis &amp; Purpose of Processing</h2>
<p>We process personal data under <strong>Legitimate Interests</strong> (responding to B2B enquiries, securing our infrastructure), <strong>Contractual Necessity</strong> (scoping services and evaluating partnership agreements), and <strong>Consent</strong> (delivering optional editorial updates to newsletter subscribers).</p>

<h2>4. Data Sharing &amp; Sub-Processors</h2>
<p>We never sell personal data. Selected operational sub-processors are engaged strictly under data-processing safeguards, including transactional email delivery (Resend), internal operational triage registers (Google Workspace / Sheets), and calendar scheduling providers (Cal.com / Calendly) when you book a consultation.</p>

<h2>5. Retention &amp; Your UK GDPR Rights</h2>
<p>Enquiry records are retained only for as long as necessary to fulfil the engagement or comply with statutory obligations. Under UK GDPR you have the right to request access, rectification, erasure, restriction of processing, or data portability, and to unsubscribe from newsletters at any time. Submit requests to <a href="mailto:info@phoennixai.com">info@phoennixai.com</a>.</p>
    `.trim(),
  },
  {
    slug: 'cookie-policy',
    title: 'Cookie Policy',
    eyebrow: 'SESSION & STORAGE TRANSPARENCY',
    summary:
      'Details of essential HTTP-only security cookies and browser storage used across public pages and the administrative control plane.',
    effectiveDate: '1 January 2026',
    version: 'v1.4',
    isPublished: true,
    contentHtml: `
<h2>1. What Are Cookies &amp; Local Storage?</h2>
<p>Cookies are small text files stored by your browser when visiting a website. PhoennixAI follows a minimal-footprint policy: we do not run intrusive cross-site advertising trackers or behavioural ad networks on our public pages.</p>

<h2>2. Strictly Necessary Cookies</h2>
<p>Our administrative CMS gateway uses signed, encrypted HTTP-only cookies strictly required for security and session integrity:</p>
<ul>
  <li><strong>Session Token Cookie (<code>phx_admin_session</code>):</strong> HTTP-only, SameSite=Lax JWT credential preserving authenticated CMS sessions and instant session revocation.</li>
  <li><strong>Pending 2FA Cookie (<code>phx_admin_2fa_pending</code>):</strong> Short-lived 5-minute cryptographic token used exclusively between password verification and TOTP verification.</li>
  <li><strong>2FA Enrollment Cookie (<code>phx_admin_2fa_setup</code>):</strong> Ephemeral 10-minute token used while scanning an authenticator QR code.</li>
</ul>

<h2>3. Functional Preferences</h2>
<p>Authenticated administrators who select a Light, Dark, or System interface theme inside CMS Settings store that local UI preference in browser <code>localStorage</code> under <code>phoennix_admin_theme</code> so the dashboard renders without visual flash on reload.</p>

<h2>4. Managing Browser Controls</h2>
<p>You can clear or block cookies through your browser settings at any time. Public visitors can browse all informational pages, blog articles, solutions hubs, and legal resources with all non-essential cookies disabled. Questions can be sent to <a href="mailto:info@phoennixai.com">info@phoennixai.com</a>.</p>
    `.trim(),
  },
  {
    slug: 'product-security',
    title: 'Product Security',
    eyebrow: 'ARCHITECTURE & SECURITY POSTURE',
    summary:
      'Technical controls, private VPC isolation, encryption, access governance, and responsible vulnerability disclosure across PhoennixAI systems.',
    effectiveDate: '1 January 2026',
    version: 'v3.0',
    isPublished: true,
    contentHtml: `
<h2>1. Private VPC &amp; Data Isolation Architecture</h2>
<p>PhoennixAI engineers enterprise AI operating systems with strict data boundaries. Production pipelines and custom LLM orchestrations are deployed inside client-controlled cloud environments or dedicated virtual private clouds (VPCs), ensuring proprietary operational records never commingle across tenants and never train public third-party foundation models.</p>

<h2>2. Encryption In Transit &amp; At Rest</h2>
<ul>
  <li><strong>Transport Security:</strong> All API endpoints, webhooks, and client interfaces enforce TLS 1.2/1.3 encryption in transit alongside strict HTTP security headers (<code>X-Frame-Options: DENY</code>, <code>X-Content-Type-Options: nosniff</code>).</li>
  <li><strong>Credential &amp; Secret Protection:</strong> Passwords are hashed using adaptive <code>bcrypt</code> work factors; TOTP 2FA secrets are encrypted at rest via AES-256-GCM before database persistence.</li>
</ul>

<h2>3. Identity, RBAC &amp; Brute-Force Defense</h2>
<ul>
  <li><strong>Role-Based Access Control:</strong> Granular workspace roles (<code>SUPER_ADMIN</code>, <code>ADMIN</code>, <code>EDITOR</code>, <code>VIEWER</code>) separate content authoring, lead triage, soft deletion, and record recovery.</li>
  <li><strong>Two-Factor Authentication:</strong> RFC 6238 TOTP authenticator support with single-use emergency recovery codes and optional workspace-wide 2FA enforcement.</li>
  <li><strong>Brute-Force Shield &amp; Auditability:</strong> Automated per-account and per-IP rate limiting, timed lockouts, and immutable security audit logs tracking authentication events, configuration changes, and record inspections.</li>
</ul>

<h2>4. HTML Sanitization &amp; Input Validation</h2>
<p>All inbound public payloads, campaign templates, and rich-text CMS documents pass strict Zod schema validation and structural HTML sanitization to prevent cross-site scripting (XSS), injection attacks, and oversized uploads.</p>

<h2>5. Vulnerability Disclosure &amp; Incident Response</h2>
<p>If you discover a potential security vulnerability in any PhoennixAI system or website, please disclose it responsibly by emailing <a href="mailto:info@phoennixai.com">info@phoennixai.com</a> with reproduction steps. Our engineering team acknowledges security reports within 24–48 hours.</p>
    `.trim(),
  },
];

