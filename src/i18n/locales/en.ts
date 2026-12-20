import type { Dictionary } from '../dictionary'

export const en: Dictionary = {
  head: {
    title: 'RexiAI | Microsoft 365 DLP Cybersecurity & Secure Automation for B2B SMEs',
    description:
      'DLP audits in Microsoft 365 and secure automation so data does not leak out of your company. Diagnostics and real controls for B2B SMEs in Spain, backed by ex-Santander, BME, and Verisure engineering and CISSP-certified technical leadership.',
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
    eyebrow: 'Data loss prevention (DLP) and secure automation · B2B SMEs in Spain',
    headline: 'Close the data leaks in your company without relying on reports nobody executes.',
    subtext:
      'You show us where your data leaks out and which manual processes slow you down; we diagnose DLP gaps across Microsoft 365, Google Workspace, or your ERP and deploy real controls with fixed scope, price, and schedule agreed before work starts.',
    proof:
      'Technical backing: Ex-Santander (cybersecurity), BME & Verisure engineering · CISSP technical leadership · NDA & GDPR Art. 28 from day one.',
    ctaBooking: 'Book a technical call (30 min, free)',
    ctaServices: 'View services and formats',
  },
  services: {
    title: 'Protect your data and automate your operations with one engineering standard',
    subtitle:
      'First close the leaks you already have; then automate your critical processes without opening new exit routes.',
    whatItSolvesLabel: 'What it solves',
    deliverableLabel: 'Concrete deliverable',
    backingLabel: 'Technical backing',
    capabilities: [
      {
        id: 'dlp-m365',
        title: 'Cybersecurity and Data Loss Prevention (DLP / Microsoft 365)',
        whatItSolves:
          'Your company exposes data without knowing it across SharePoint, OneDrive, Teams, Exchange, and AI tools: ungoverned inherited permissions, non-expiring external links, and unlabeled confidential records.',
        deliverable:
          'Read-only prioritized diagnostic and executable remediation roadmap on a fixed schedule, with optional production implementation in Microsoft Purview and anti-exfiltration controls.',
        backing:
          'Practice backed by a CISSP-certified specialist experienced in auditing Microsoft environments.',
      },
      {
        id: 'secure-automation',
        title: 'Secure Process Automation & ERP Integration',
        whatItSolves:
          'Your critical back-office workflows depend on fragile spreadsheets, manual copy-paste between ERP and email, or unmonitored scripts without access control.',
        deliverable:
          'Custom software and automations deployed on your own infrastructure, with clean code, end-to-end traceability, and 100% ownership for your company.',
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
    title: 'Two engagement formats. Closed scope, no hourly retainers.',
    intro:
      'Your B2B SME (25 to 250 employees) sets the scope: we audit Microsoft 365 and Purview, plus Google Workspace, hybrid environments, and ERPs. After the 30-minute technical session you receive a closed-scope proposal and schedule within 48 hours.',
    diagnostic: {
      tag: 'Format 01 · Diagnostic',
      label: 'Data Loss Prevention (DLP) Diagnostic',
      figure: 'Read-only · Closed scope',
      scope:
        'For companies that need to know where sensitive data can leak before changing anything.',
      note: 'Zero-change audit across email, cloud storage, external permissions, and generative AI, delivering an executive report and prioritized roadmap. Native specialty in Microsoft 365 / Purview; scope and schedule locked in writing after the call for Google Workspace and hybrid environments.',
      cta: 'Request technical session',
    },
    implementation: {
      tag: 'Format 02 · Execution',
      label: 'DLP Implementation + Secure Automation',
      figure: 'Production deployment · Closed scope',
      scope:
        'For teams ready to close real gaps and automate critical processes without opening new risks.',
      note: 'Native deployment in Microsoft Purview / M365 or architecture tailored to your corporate stack, secure internal workflow automation without exposed data, technical documentation, and IT handover. Fixed price and schedule agreed before kickoff.',
      cta: 'Request technical session',
    },
    callout: {
      title: 'Who is this service not for?',
      body: 'If your company has fewer than 25 employees, is looking for reactive day-to-day IT support, or only wants a compliance PDF without fixing real gaps, we are not the right fit.',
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
    title: 'Who will lead your project',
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
    title: 'Book an initial technical call (30 min, free)',
    narrativeFree:
      'Your 30-minute technical session with no generic sales pitch: we review your Microsoft 365 environment, data loss (DLP) risks, or internal process to automate, and confirm whether it fits a closed-scope project.',
    narrativePaid:
      'Your 30-minute technical session with no generic sales pitch: we review your Microsoft 365 environment, DLP risks, or internal process to automate and scope a closed proposal within 48 hours.',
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
      companyLabel: 'Company',
      companyPlaceholder: 'e.g. Industrias Norte S.L.',
      companyHelper: 'So we can prepare for your environment',
      companyInvalid: 'Please enter your company name (at least 2 characters)',
      companySizeLabel: 'Company size',
      companySizePlaceholder: 'Select a range',
      companySizeOptions: {
        under_25: '< 25 employees',
        '25_50': '25-50 employees',
        '51_150': '51-150 employees',
        '151_250': '151-250 employees',
        over_250: '> 250 employees',
      },
      environmentLabel: 'What is your primary work and data environment?',
      environmentPlaceholder: 'Select your environment',
      environmentOptions: {
        m365: 'Microsoft 365 (SharePoint, Teams, email)',
        google_workspace: 'Google Workspace (Drive, Gmail)',
        hybrid_erp: 'Hybrid environment (cloud + on-premise / ERP)',
        other: 'Other environment',
      },
      primaryNeedLabel: 'Primary need',
      primaryNeedPlaceholder: 'Select a priority',
      primaryNeedOptions: {
        dlp_audit: 'DLP audit / data leak prevention',
        compliance: 'Client requirement, cyber insurance, or NIS2',
        automation: 'Secure process automation',
        both: 'Both / evaluate priorities',
      },
      notesLabel: 'Additional context (optional)',
      notesPlaceholder:
        'e.g. User count, M365 license (Business Premium / E3 / E5), or timeline...',
      notesTooLong: 'Additional context exceeds 400 characters',
      submit: 'Book and pay',
      submitFree: 'Book a technical call (30 min, free)',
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
    body: 'Tell us briefly about your company, approximate team size, and whether the focus is a Microsoft 365 DLP diagnostic or internal automation. We reply within 24 business hours.',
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
