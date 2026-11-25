export interface CaseStudyItem {
  slug: string;
  metric: string;
  client: string;
  infrastructureType: string;
  headline: string;
  date: string;
  summary: string;
  techStack: string[];
  bottleneck: string;
  architecture: string;
  financialImpact: string;
}

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    slug: 'global-logistics-group',
    metric: '40% Overhead Reduction',
    client: 'GLOBAL LOGISTICS GROUP',
    infrastructureType: 'PRODUCTION READY PIPELINE',
    headline: 'AUTOMATING 92% OF MANUAL INVOICING FOR GLOBAL LOGISTICS GROUP',
    date: '14 Aug 2026',
    summary:
      'Automated 92% of manual invoicing workflows and integrated legacy database systems with AI verification pipelines.',
    techStack: ['#NextJS', '#RevolutAPI', '#StripeAPI'],
    bottleneck:
      "Global Logistics Group processed inbound freight invoices by hand across three regional teams, each re-keying the same shipment data into a legacy ERP. Discrepancies between paper manifests and digital records were caught days later, if at all, and reconciliation absorbed a full-time analyst's week every month.",
    architecture:
      'We built a native ingestion pipeline that reads incoming manifests, cross-references shipment IDs against the ERP in real time, and auto-generates verified invoices. A lightweight review queue surfaces only the exceptions that need a human decision, everything else posts automatically.',
    financialImpact:
      'Manual invoicing dropped from 100% to 8% of volume. The reconciliation analyst role was redirected to exception handling and vendor relationships instead of data entry, and month-end close moved from 9 days to 3.',
  },
  {
    slug: 'northbridge-retail-group',
    metric: '400+ Hours Saved',
    client: 'NORTHBRIDGE RETAIL GROUP',
    infrastructureType: 'PRODUCTION READY PIPELINE',
    headline: 'CONSOLIDATING 40-STORE RECONCILIATION FOR NORTHBRIDGE RETAIL GROUP',
    date: '14 Aug 2026',
    summary:
      'Replaced three disconnected spreadsheet workflows with one automated reconciliation pipeline across 40 store locations.',
    techStack: ['#Postgres', '#WebSockets', '#GoogleSheetsAPI'],
    bottleneck:
      'Forty store locations reported weekly stock counts into three disconnected spreadsheets, each maintained by a different regional manager. Head office spent most of Monday reconciling versions before anyone could see real inventory position.',
    architecture:
      'We consolidated the three sheets into a single Postgres-backed system with a live WebSocket feed. Store managers keep their familiar spreadsheet-style entry point; the backend reconciles automatically and flags variances above a set threshold the moment they appear.',
    financialImpact:
      'Head office recovered more than 400 hours a year previously spent on manual reconciliation, and stock visibility moved from a weekly snapshot to real time across all 40 locations.',
  },
  {
    slug: 'meridian-health-partners',
    metric: '82% Automation Rate',
    client: 'MERIDIAN HEALTH PARTNERS',
    infrastructureType: 'PRODUCTION READY PIPELINE',
    headline: 'AUTOMATING PATIENT INTAKE & TRIAGE FOR MERIDIAN HEALTH PARTNERS',
    date: '14 Aug 2026',
    summary:
      'Deployed an AI intake and triage layer that now handles the majority of routine patient scheduling without staff input.',
    techStack: ['#FastAPI', '#TwilioAPI', '#OpenAI'],
    bottleneck:
      'Front-desk staff at Meridian Health Partners spent the majority of their day on routine scheduling calls, appointment requests, reschedules, and basic intake questions that followed the same script every time, leaving little time for patients who needed real attention.',
    architecture:
      'We deployed an AI intake layer that handles routine scheduling and triage conversations by phone and web chat, escalating anything outside a defined routine set to staff immediately. Every automated interaction is logged and reviewable.',
    financialImpact:
      'The system now resolves 82% of routine scheduling and intake requests without staff input, freeing front-desk time for higher-need patients and cutting average call wait time significantly.',
  },
];

export function getCaseStudyBySlug(slug: string): CaseStudyItem | undefined {
  return CASE_STUDIES.find((cs) => cs.slug === slug);
}

