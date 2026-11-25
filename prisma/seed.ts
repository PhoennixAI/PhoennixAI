import { PrismaClient, AdminRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { DEFAULT_LEGAL_DOCUMENTS } from '../src/data/legalDocuments';

const prisma = new PrismaClient();

async function main() {
  const seedEmail = (process.env.ADMIN_SEED_EMAIL || 'admin@phoennixai.com').trim().toLowerCase();
  const seedPassword = process.env.ADMIN_SEED_PASSWORD || 'ChangeMe!Phoennix2026';
  const seedName = process.env.ADMIN_SEED_NAME || 'Valerie Wilcox';

  // 1. Seed initial Super Admin (idempotent, preserves modified passwords/2FA on re-runs)
  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: seedEmail },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(seedPassword, 12);
    const createdAdmin = await prisma.adminUser.create({
      data: {
        email: seedEmail,
        passwordHash,
        fullName: seedName,
        role: AdminRole.SUPER_ADMIN,
        isActive: true,
      },
    });
    await prisma.securityAuditLog.create({
      data: {
        adminUserId: createdAdmin.id,
        action: 'ADMIN_SEED_CREATED',
        ipAddress: '127.0.0.1',
        details: `Initial SUPER_ADMIN account seeded for ${seedEmail}`,
      },
    });
    console.log(`[seed] Created initial SUPER_ADMIN account: ${seedEmail}`);
  } else {
    console.log(`[seed] SUPER_ADMIN account already exists: ${seedEmail}`);
  }

  // 2. Seed Blog Posts
  const blogPosts = [
    {
      slug: 'invisible-cost-manual-workflows',
      title:
        'The Invisible Cost of Manual Workflows: How much is a disjointed SaaS stack costing your enterprise?',
      excerpt:
        'Most enterprise organizations are leaking capital without realizing it and it never shows up as a single line item on the balance sheet.',
      categoryLabel: 'ENTERPRISE AI STRATEGY',
      filterKey: 'STRATEGY',
      readTime: '9 min read',
      author: 'PHOENNIXAI TEAM',
      dateLabel: '3 Sept, 2026',
      featuredImage: '/deebe988389530890b26e194296bfa9a865cec79.png',
      imagePosition: 'center 76%',
      isFeatured: true,
      isPublished: true,
      sectionsJson: JSON.stringify([
        {
          heading: 'Why SaaS Sprawl Masks True Operational Overhead',
          body: 'Every disconnected CRM, spreadsheet tracker, billing ledger, and chat channel forces high-value staff to act as human middleware. Across mid-market and enterprise teams, re-keying records, chasing approvals, and reconciling version drift routinely consumes 18% to 30% of weekly operational capacity—yet never appears on a software invoice.',
        },
        {
          heading: 'Quantifying the Hidden Tax',
          body: 'Start by auditing three metrics across your top five recurring workflows: total human touch-time per transaction, average error-rework rate, and latency between trigger and completion. Multiplying those figures by loaded team cost almost always reveals six-to-seven-figure annual leakage.',
        },
        {
          heading: 'Moving to a Unified, Deterministic Pipeline',
          body: 'Rather than ripping out core systems, modern AI orchestration layers sit cleanly on top of your existing stack—ingesting events, enforcing deterministic validation rules, and escalating only genuine exceptions to human reviewers.',
        },
      ]),
    },
    {
      slug: 'building-vs-licensing-white-label-ai',
      title:
        'Building vs. Licensing: Why Forward-Thinking Agencies Are Moving to White-Label AI Infrastructure',
      excerpt:
        'The biggest mistake a growing agency or scaling enterprise can make is falling into the “Build from Scratch”',
      categoryLabel: 'ENTERPRISE AI STRATEGY',
      filterKey: 'STRATEGY',
      readTime: '9 min read',
      author: 'PHOENNIXAI TEAM',
      dateLabel: '3 Sept, 2026',
      featuredImage: '/602ec486ec4ca68b87a70af91a0b1fa3f653a4a4.png',
      imagePosition: 'center',
      isFeatured: false,
      isPublished: true,
      sectionsJson: JSON.stringify([
        {
          heading: 'The Build-from-Scratch Trap',
          body: 'Engineering bespoke authentication, observability, webhook retries, billing hooks, and guardrail layers from scratch burns months of runway before a single customer workflow ever ships. Meanwhile, maintenance overhead compounds with every client deployment.',
        },
        {
          heading: 'The Economics of White-Label Core Infrastructure',
          body: 'Licensing battle-tested, white-label automation cores lets technical teams preserve 100% brand ownership and source-level customizability while cutting time-to-production from quarters down to weeks.',
        },
        {
          heading: 'Where to Build Custom vs. Where to License',
          body: 'Reserve custom engineering for domain-specific logic, proprietary datasets, and UX differentiation. License repeatable infrastructure primitives—ingestion pipelines, SLA ticketing cores, and payment/KYC orchestration—so your engineers stay focused on client value.',
        },
      ]),
    },
    {
      slug: '3-step-operations-audit',
      title:
        "The 3-Step Operations Audit: Mapping Your Team's Internal Bottlenecks Before You Automate",
      excerpt:
        "You cannot automate a process that you do not understand. Map it first, here's the framework we use",
      categoryLabel: 'INDUSTRY TREND AND USE CASE',
      filterKey: 'USE CASES',
      readTime: '9 min read',
      author: 'PHOENNIXAI TEAM',
      dateLabel: '3 Sept, 2026',
      featuredImage: '/357f32302b6a7244c3eb0dd9704146940e0a1c26.png',
      imagePosition: 'center',
      isFeatured: false,
      isPublished: true,
      sectionsJson: JSON.stringify([
        {
          heading: 'Step 1: Trace Data Flows Across Departments',
          body: 'Before writing a single prompt or webhook, map how requests move across HR, Finance, Sales, and Support. Mark every handoff where data switches tools, waits in an inbox, or requires manual copy-pasting.',
        },
        {
          heading: 'Step 2: Isolate High-Frequency Blockages',
          body: 'Rank every bottleneck by volume, error impact, and rule determinism. Automating a brittle, low-volume edge case rarely pays back; automating high-frequency triage, invoicing, or onboarding loops unlocks immediate ROI.',
        },
        {
          heading: 'Step 3: Define Guardrails & Ownership Before Build',
          body: 'Establish clear failure modes, human-in-the-loop escalation thresholds, and an operational owner for each automated loop. Only once the blueprint is verified should engineering begin.',
        },
      ]),
    },
  ];

  for (const post of blogPosts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {},
      create: post,
    });
  }
  console.log(`[seed] Ensured ${blogPosts.length} blog posts.`);

  // 3. Seed Case Studies
  const caseStudies = [
    {
      slug: 'global-logistics-group',
      metricHighlight: '40% Overhead Reduction',
      clientName: 'GLOBAL LOGISTICS GROUP',
      infrastructureType: 'PRODUCTION READY PIPELINE',
      headline: 'AUTOMATING 92% OF MANUAL INVOICING FOR GLOBAL LOGISTICS GROUP',
      dateLabel: '14 Aug 2026',
      summary:
        'Automated 92% of manual invoicing workflows and integrated legacy database systems with AI verification pipelines.',
      techStackJson: JSON.stringify(['#NextJS', '#RevolutAPI', '#StripeAPI']),
      bottleneck:
        "Global Logistics Group processed inbound freight invoices by hand across three regional teams, each re-keying the same shipment data into a legacy ERP. Discrepancies between paper manifests and digital records were caught days later, if at all, and reconciliation absorbed a full-time analyst's week every month.",
      architecture:
        'We built a native ingestion pipeline that reads incoming manifests, cross-references shipment IDs against the ERP in real time, and auto-generates verified invoices. A lightweight review queue surfaces only the exceptions that need a human decision, everything else posts automatically.',
      financialImpact:
        'Manual invoicing dropped from 100% to 8% of volume. The reconciliation analyst role was redirected to exception handling and vendor relationships instead of data entry, and month-end close moved from 9 days to 3.',
      sortOrder: 1,
    },
    {
      slug: 'northbridge-retail-group',
      metricHighlight: '400+ Hours Saved',
      clientName: 'NORTHBRIDGE RETAIL GROUP',
      infrastructureType: 'PRODUCTION READY PIPELINE',
      headline: 'CONSOLIDATING 40-STORE RECONCILIATION FOR NORTHBRIDGE RETAIL GROUP',
      dateLabel: '14 Aug 2026',
      summary:
        'Replaced three disconnected spreadsheet workflows with one automated reconciliation pipeline across 40 store locations.',
      techStackJson: JSON.stringify(['#Postgres', '#WebSockets', '#GoogleSheetsAPI']),
      bottleneck:
        'Forty store locations reported weekly stock counts into three disconnected spreadsheets, each maintained by a different regional manager. Head office spent most of Monday reconciling versions before anyone could see real inventory position.',
      architecture:
        'We consolidated the three sheets into a single Postgres-backed system with a live WebSocket feed. Store managers keep their familiar spreadsheet-style entry point; the backend reconciles automatically and flags variances above a set threshold the moment they appear.',
      financialImpact:
        'Head office recovered more than 400 hours a year previously spent on manual reconciliation, and stock visibility moved from a weekly snapshot to real time across all 40 locations.',
      sortOrder: 2,
    },
    {
      slug: 'meridian-health-partners',
      metricHighlight: '82% Automation Rate',
      clientName: 'MERIDIAN HEALTH PARTNERS',
      infrastructureType: 'PRODUCTION READY PIPELINE',
      headline: 'AUTOMATING PATIENT INTAKE & TRIAGE FOR MERIDIAN HEALTH PARTNERS',
      dateLabel: '14 Aug 2026',
      summary:
        'Deployed an AI intake and triage layer that now handles the majority of routine patient scheduling without staff input.',
      techStackJson: JSON.stringify(['#FastAPI', '#TwilioAPI', '#OpenAI']),
      bottleneck:
        'Front-desk staff at Meridian Health Partners spent the majority of their day on routine scheduling calls, appointment requests, reschedules, and basic intake questions that followed the same script every time, leaving little time for patients who needed real attention.',
      architecture:
        'We deployed an AI intake layer that handles routine scheduling and triage conversations by phone and web chat, escalating anything outside a defined routine set to staff immediately. Every automated interaction is logged and reviewable.',
      financialImpact:
        'The system now resolves 82% of routine scheduling and intake requests without staff input, freeing front-desk time for higher-need patients and cutting average call wait time significantly.',
      sortOrder: 3,
    },
  ];

  for (const cs of caseStudies) {
    await prisma.caseStudy.upsert({
      where: { slug: cs.slug },
      update: {},
      create: cs,
    });
  }
  console.log(`[seed] Ensured ${caseStudies.length} case studies.`);

  // 4. Seed Career Roles
  const careerRoles = [
    {
      slug: 'operational-audit',
      title: 'OPERATIONAL AUDIT',
      displayName: 'Operational Audit',
      team: 'Engineering',
      locationType: 'San Francisco, CA (Hybrid) / Full-time',
      summary:
        'Deconstruct complex enterprise workflows, benchmark system bottlenecks, and produce deterministic automation audit specifications for high-growth client stacks.',
      deliverablesJson: JSON.stringify([
        'Conduct technical stack diagnostics across CRMs, ERPs, and legacy APIs',
        'Quantify latency, manual overhead, and ROI models for automation builds',
        'Co-author production architecture specs with systems architects',
      ]),
      isActive: true,
      sortOrder: 1,
    },
    {
      slug: 'strategy-blueprint',
      title: 'STRATEGY BLUEPRINT',
      displayName: 'Strategy Blueprint',
      team: 'Product Strategy',
      locationType: 'New York, NY (Remote) / Full-time',
      summary:
        'Translate executive operational goals into concrete, multi-phase AI transformation blueprints with clear risk guardrails and measurable yield targets.',
      deliverablesJson: JSON.stringify([
        'Design end-to-end AI adoption roadmaps for enterprise stakeholders',
        'Align LLM capabilities and evaluation metrics with business KPIs',
        'Lead scoping workshops and technical discovery sessions',
      ]),
      isActive: true,
      sortOrder: 2,
    },
    {
      slug: 'system-integration',
      title: 'SYSTEM INTEGRATION',
      displayName: 'System Integration',
      team: 'Deployment',
      locationType: 'Austin, TX (On-site) / Contract',
      summary:
        'Engineer resilient middleware, private VPC pipelines, and deterministic API bridges connecting autonomous AI agents directly into mission-critical client environments.',
      deliverablesJson: JSON.stringify([
        'Build zero-downtime data ingestion and webhook orchestration layers',
        'Enforce strict security, compliance logging, and role-based access controls',
        'Own production cutovers, observability dashboards, and post-launch tuning',
      ]),
      isActive: true,
      sortOrder: 3,
    },
    {
      slug: 'logic-tuning',
      title: 'LOGIC TUNING',
      displayName: 'Logic Tuning',
      team: 'Data Science',
      locationType: 'London, UK (Remote) / Full-time',
      summary:
        'Develop systematic evaluation harnesses, retrieval architectures, and fine-tuning loops that drive hallucination rates down and precision up across production models.',
      deliverablesJson: JSON.stringify([
        'Architect RAG evaluation suites and deterministic prompt pipelines',
        'Optimize model latency, throughput, and inference cost inside private VPCs',
        'Research and deploy automated verification and self-correction loops',
      ]),
      isActive: true,
      sortOrder: 4,
    },
  ];

  for (const role of careerRoles) {
    await prisma.careerRole.upsert({
      where: { slug: role.slug },
      update: {},
      create: role,
    });
  }
  console.log(`[seed] Ensured ${careerRoles.length} career roles.`);

  // 5. Seed White-Label Templates
  const templates = [
    {
      slug: 'enterprise-automation-core',
      iconKey: 'monitor',
      title: 'ENTERPRISE AUTOMATION CORE (V2.4)',
      modalTitle: 'Enterprise Automation Core (V2.4)',
      description:
        'Ready-to-deploy modular CRM template featuring native Stripe and Revolut payment hooks with fully white-label operational dashboard.',
      tagsJson: JSON.stringify(['#NextJS', '#RevolutAPI', '#StripeAPI']),
      sortOrder: 1,
    },
    {
      slug: 'support-ops-console',
      iconKey: 'clock',
      title: 'SUPPORT OPS CONSOLE (V1.6)',
      modalTitle: 'Support Ops Console (V1.6)',
      description:
        'Ticketing and SLA-tracking core featuring AI-drafted replies and escalation routing, ready for white-label rollout.',
      tagsJson: JSON.stringify(['#Postgres', '#WebSockets']),
      sortOrder: 2,
    },
    {
      slug: 'onboarding-flow-kit',
      iconKey: 'square',
      title: 'ONBOARDING FLOW KIT (V1.2)',
      modalTitle: 'Onboarding Flow Kit (V1.2)',
      description:
        'Modular multi-step onboarding and KYC template with integrated document capture and progress persistence, built for rapid reskinning.',
      tagsJson: JSON.stringify(['#React', '#S3']),
      sortOrder: 3,
    },
  ];

  for (const tpl of templates) {
    await prisma.whiteLabelTemplate.upsert({
      where: { slug: tpl.slug },
      update: {},
      create: tpl,
    });
  }
  console.log(`[seed] Ensured ${templates.length} white-label templates.`);

  // 6. Seed Services FAQs (only if table is empty to stay idempotent)
  const existingFaqCount = await prisma.faqItem.count();
  if (existingFaqCount === 0) {
    const faqs = [
      {
        question: 'How do your introductory and discovery calls work?',
        answer:
          "We make getting started simple. First, you'll book a brief, complimentary 15-minute Intro Call (a simple vibe check) to see if we're a good fit. If there's a match, we move to a 30-minute Discovery Session to walk through your current software stack, operational bottlenecks, and scaling goals.",
        sortOrder: 1,
      },
      {
        question: 'What do I need to prepare beforehand?',
        answer:
          'Nothing formal. It helps to have a rough mental list of the software tools you use today (CRM, ERP, databases) and a clear idea of which daily workflows feel the slowest, most repetitive, or most error-prone. The more concrete details you can share about your day-to-day friction, the faster we can map out a solution.',
        sortOrder: 2,
      },
      {
        question: 'How is pricing decided?',
        answer:
          'Pricing is based entirely on the number of internal systems involved, integration complexity, and transaction volume. During our free Discovery Session, we will provide a clear, estimated pricing range. If you choose to move forward, an exact, fixed-fee quote is finalized once your full custom technical architecture blueprint is mapped out.',
        sortOrder: 3,
      },
      {
        question: 'Do you work with our existing tools, or replace them?',
        answer:
          'We integrate directly with what you already run; including your CRM, ERP, legacy databases, and third-party APIs. We design custom, autonomous AI workflows that sit cleanly on top of your existing software stack, meaning zero forced migrations and zero disruption to your daily operations.',
        sortOrder: 4,
      },
      {
        question: 'What happens after my AI automation system builds launch?',
        answer:
          'Every build includes a dedicated post-launch tuning window to monitor performance, squash bugs, and optimize your loops. For long-term peace of mind as your business scales, we also offer predictable monthly support retainers for continuous system architecture updates and modifications.',
        sortOrder: 5,
      },
    ];
    await prisma.faqItem.createMany({ data: faqs });
    console.log(`[seed] Seeded ${faqs.length} FAQ items.`);
  } else {
    console.log(`[seed] FAQ items already exist (${existingFaqCount}).`);
  }

  // 7. Seed Default Site & Footer Settings
  await prisma.siteSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: { id: 'default' },
  });
  console.log('[seed] Ensured default SiteSettings record.');

  // 8. Seed Legal & Security Documents
  for (const doc of DEFAULT_LEGAL_DOCUMENTS) {
    await prisma.legalDocument.upsert({
      where: { slug: doc.slug },
      update: {},
      create: {
        slug: doc.slug,
        title: doc.title,
        eyebrow: doc.eyebrow,
        summary: doc.summary,
        effectiveDate: doc.effectiveDate,
        version: doc.version,
        contentHtml: doc.contentHtml,
        isPublished: doc.isPublished,
      },
    });
  }
  console.log(`[seed] Ensured ${DEFAULT_LEGAL_DOCUMENTS.length} legal & security documents.`);
}

main()
  .catch((err) => {
    console.error('[seed] Failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

