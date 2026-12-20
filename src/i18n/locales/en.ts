import type { Dictionary } from '../dictionary'

export const en: Dictionary = {
  head: {
    title: 'RexiAI | Microsoft 365 DLP Cybersecurity & Secure Automation for B2B SMEs',
    description:
      'Microsoft 365 Data Loss Prevention (DLP) audits and secure internal process automation for B2B SMEs in Spain. Engineering backed by Santander, BME, and Verisure experience alongside CISSP-certified technical leadership.',
    locale: 'en_GB',
    alternate: 'es_ES',
  },
  a11y: {
    skipToContent: 'Skip to content',
  },
  nav: {
    services: 'Services',
    booking: "Let's talk",
    contact: 'Contact',
    privacy: 'Privacy',
  },
  switcher: {
    es: 'ES',
    en: 'EN',
  },
  hero: {
    eyebrow: 'DLP Cybersecurity · Secure Automation · B2B SMEs (Spain)',
    headline: 'We protect your Microsoft 365 data and automate your critical processes.',
    subtext:
      'Unlike consultancies that stop at theoretical PDF reports and agencies that automate without guardrails, we deliver Microsoft 365 DLP audits, technical remediation, and custom automations with banking-grade engineering rigor.',
    ctaBooking: 'Request initial diagnostic (30 min)',
    ctaServices: 'View services and pricing',
  },
  services: {
    title: 'Two capabilities, one engineering standard',
    subtitle:
      'Security without execution is paper compliance. Automation without security is an open breach.',
    whatItSolvesLabel: 'What it solves',
    deliverableLabel: 'Concrete deliverable',
    backingLabel: 'Technical backing',
    capabilities: [
      {
        id: 'dlp-m365',
        title: 'Cybersecurity & Data Loss Prevention (DLP / Microsoft 365)',
        whatItSolves:
          'Silent data leaks across SharePoint, OneDrive, Teams, Exchange, and AI tools: ungoverned inherited permissions, non-expiring external links, and unlabeled confidential records.',
        deliverable:
          'Prioritized diagnostic and executable remediation roadmap in 10 business days, with optional production implementation in Microsoft Purview and anti-exfiltration controls.',
        backing:
          'Practice led alongside a CISSP-certified specialist experienced in auditing Microsoft environments (identity and credentials shared privately under NDA on the initial call).',
      },
      {
        id: 'secure-automation',
        title: 'Secure Process Automation & ERP Integration',
        whatItSolves:
          'Critical back-office workflows trapped in fragile spreadsheets, manual copy-paste between ERP and email, or unmonitored scripts without access control.',
        deliverable:
          'Custom software and automations deployed on your own infrastructure, with clean code, end-to-end traceability, and 100% client ownership.',
        backing:
          'Software engineering with 10+ years in regulated critical systems, with zero hidden vendor lock-in or black boxes.',
      },
    ],
    beforeLabel: 'before',
    afterLabel: 'after',
    examples: [
      {
        id: 'dlp-control',
        trade: 'Data control (M365 / DLP)',
        before:
          'SharePoint folders and OneDrive links shared externally with no expiration and zero visibility into outgoing data.',
        after:
          'Sensitivity labels, active Microsoft Purview DLP policies, and clear alerts on exfiltration attempts.',
      },
      {
        id: 'technical-remediation',
        trade: 'Technical remediation',
        before:
          'An 80-page PDF audit report sitting in a drawer because internal IT lacks bandwidth or guidance to apply it.',
        after:
          'Hardened permissions, production policies enforced, and documented changes ready for your IT team.',
      },
      {
        id: 'erp-operations',
        trade: 'Operations & ERP',
        before:
          'Invoices, orders, and reports re-keyed by hand across email, spreadsheets, and the ERP with recurring errors.',
        after:
          'Automated integration running on your infrastructure, with data validation, audit logs, and full control.',
      },
    ],
  },
  pricing: {
    title: 'Closed scope, no surprises',
    intro: 'We work on closed-scope projects, never opaque hourly retainers.',
    diagnostic: {
      tag: 'Entry point',
      label: 'Microsoft 365 DLP & Security Diagnostic',
      figure: '€3,000 + VAT',
      scope:
        'For SMEs with 25-150 employees. Delivered in 10 business days. Custom quote for organizations with 250+ employees.',
      note: 'Exposure audit across SharePoint, OneDrive, Teams, Exchange, and AI tools, executive prioritized report, budgeted remediation roadmap, and walkthrough session with leadership and IT.',
    },
    implementation: {
      tag: 'Project',
      label: 'DLP Implementation and/or Custom Automation',
      figure: 'Custom quote',
      scope:
        'Full DLP implementation from €7,500 + VAT. Includes a €1,500 diagnostic credit when contracting the DLP implementation.',
      note: 'Production Microsoft Purview configuration, anti-exfiltration controls, and/or secure ERP automations deployed directly in your own accounts.',
    },
    callout: {
      title: 'Optional periodic DLP posture review',
      body: 'Automated quarterly or biannual reviews to catch permission drift and new exposures, with no heavy monthly retainer and no unnecessary 24/7 SOC cost.',
    },
  },
  proof: {
    title: 'Why trust us with access to your systems',
    pillars: [
      {
        id: 'critical-systems',
        title: 'Critical systems engineering (10+ years)',
        body: 'Proven software engineering track record in regulated, high-reliability environments: Open Digital Services (Grupo Santander, cybersecurity team), Grupo BME (Spanish Stock Exchanges), and Verisure España.',
      },
      {
        id: 'cissp-leadership',
        title: 'CISSP-certified technical leadership',
        body: 'Practice led alongside a CISSP-certified specialist experienced in auditing Microsoft environments. Full identity and credentials are shared privately under NDA on the initial call.',
      },
      {
        id: 'legal-ownership',
        title: 'Legal transparency & full ownership',
        body: 'Non-disclosure agreement (NDA) and GDPR art. 28 data processing agreement signed from day one. All code, policies, and data remain permanently inside client-owned accounts.',
      },
    ],
  },
  about: {
    title: 'Who leads the engineering',
    name: 'Daniel Bueno',
    role: 'Founder & Software Engineer · RexiAI',
    location: 'Spain (remote delivery and on-site project sessions)',
    email: 'info@rexi-ai.com',
    githubLabel: 'github.com/RexiAI',
    githubUrl: 'https://github.com/RexiAI',
    bio: 'Telecommunications Engineer from the Universidad de Valladolid with over 10 years building software in critical, regulated environments: the cybersecurity team at Open Digital Services (Banco Santander), Grupo BME, and Verisure España. At RexiAI I lead secure automation architecture and technical remediation, partnering with CISSP-certified technical leadership on audit and DLP.',
  },
  faq: {
    title: 'Frequently asked questions',
    items: [
      {
        id: 'credentials-nda',
        question:
          'Who accesses our systems and what legal and technical safeguards do you provide?',
        answer:
          'We sign a non-disclosure agreement (NDA) and a GDPR art. 28 data processing agreement before touching any environment. Technical execution combines banking and cybersecurity engineering experience with a CISSP-certified specialist backing the audit deliverable, with full credentials shared under NDA on the initial call.',
      },
      {
        id: 'existing-it-provider',
        question: 'We already have an IT provider for Microsoft 365. How is this different?',
        answer:
          'A managed IT provider handles day-to-day support, licensing, and operational tickets. We provide an independent review focused on data loss prevention (DLP), critical permission governance, and advanced automation, collaborating alongside your existing provider rather than replacing them.',
      },
      {
        id: 'tenant-data-ownership',
        question: 'Where do the data, policies, and code you deliver live?',
        answer:
          'Everything stays inside your own Microsoft 365 tenant and corporate infrastructure. We retain zero copies of your documents or databases, and any temporary access is granted with least privilege and can be revoked immediately by your team.',
      },
      {
        id: 'why-combine-dlp-automation',
        question: 'Why combine DLP cybersecurity with process automation?',
        answer:
          'Because ungoverned automations and AI tools create new exfiltration paths, while audits without remediation code or configuration leave gaps open. Addressing both with one engineering team ensures automations are secure by design.',
      },
      {
        id: 'no-soc-no-erp-replacement',
        question: 'Do we need to hire a 24/7 SOC or replace our existing ERP?',
        answer:
          'No. We work on top of the Microsoft 365 and ERP stack you already run today, with no disruptive migrations or oversized retainers. If you want ongoing oversight, we offer bounded periodic reviews without requiring a 24/7 SOC or heavy monthly fees.',
      },
    ],
  },
  booking: {
    title: 'Book an initial diagnostic session (30 min)',
    narrativeFree:
      'No generic sales pitch. In 30 minutes we review your Microsoft 365 environment, data loss (DLP) risks, or internal process to automate, and confirm whether it fits a closed-scope project.',
    narrativePaid:
      'A 30-minute technical session with no generic sales pitch: we review your Microsoft 365 environment, DLP risks, or internal process to automate and scope a closed proposal within 48 hours.',
    stepsFree: [
      'Pick a slot',
      'We review your environment and priority',
      'Receive a closed proposal within 48 h',
    ],
    stepsPaid: [
      'Pick a slot',
      'We review your environment and priority',
      'Receive a closed proposal within 48 h',
    ],
    qualificationTitle: 'To make the most of the 30 minutes, have ready:',
    qualificationItems: [
      'Your company name and industry',
      'Approximate employee count',
      'Whether you currently operate on Microsoft 365',
    ],
    priceLine: 'Technical diagnostic session (30 min).',
    freeNote: 'Initial session at no cost and no obligation.',
    pending: 'Loading booking…',
    form: {
      dateLabel: 'Date',
      dateHelper: 'Pick a day to see available slots (Madrid time)',
      dateSelected: 'Selected date',
      slotLabel: 'Available slots',
      slotEmpty: 'No slots that day. Try another date.',
      slotLoading: 'Loading slots...',
      durationLabel: 'Duration',
      emailLabel: 'Your work email',
      emailHelper: 'We will use this email for confirmation',
      emailInvalid: 'Please enter a valid email',
      nameLabel: 'Your name',
      nameHelper: 'So we know who the session is for',
      nameTooLong: 'The name is too long',
      submit: 'Book and pay',
      submitFree: 'Request initial diagnostic (30 min)',
      pending: 'Loading…',
      submitting: 'Redirecting to Stripe...',
      submittingDirect: 'Sending your reservation...',
      required: 'This field is required',
      conflict: 'That slot is no longer available. Please choose another.',
    },
    confirmation: {
      title: 'Booking confirmed',
      dateLabel: 'Date',
      timeLabel: 'Time',
      note: 'We emailed your confirmation, including the link to join your session.',
    },
  },
  contact: {
    title: 'Prefer to reach out by corporate email?',
    body: 'Share your company, approximate team size, and whether the focus is a Microsoft 365 DLP diagnostic or internal automation. We reply within one business day.',
    cta: 'Send technical inquiry',
    email: 'info@rexi-ai.com',
  },
  result: {
    successTitle: 'Booking received',
    successBody:
      'Your booking has been confirmed. You will receive confirmation by email and calendar.',
    successAction: 'Back to home',
    cancelTitle: 'Booking cancelled',
    cancelBody: 'You cancelled the payment process. You can try again whenever you like.',
    cancelAction: 'Back to booking',
  },
  footer: {
    rights: 'All rights reserved',
    privacy: 'Privacy policy',
    legalNotice: 'Legal notice',
  },
}
