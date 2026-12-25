import type { Dictionary } from '../../dictionary'
import type { esLanding } from '../es/landing'

export const enLanding: Pick<Dictionary, keyof typeof esLanding> = {
  head: {
    title: 'RexiAI | Microsoft 365 DLP Cybersecurity & Secure Automation for B2B SMEs',
    description:
      'DLP audits in Microsoft 365 and secure automation so data does not leak out of your company. Diagnostics and real controls for B2B SMEs in Spain, led by ex-Santander (cybersecurity), BME, and Verisure telecommunications engineers and a CISSP-certified specialist.',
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
      'Telecommunications engineers (ex-Santander cybersecurity, BME & Verisure) · CISSP-certified specialist · NDA & GDPR Art. 28 from day one.',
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
      'Your B2B SME (20 to 250 employees) sets the scope: we audit Microsoft 365 and Purview, plus Google Workspace, hybrid environments, and ERPs. After the 30-minute technical session you receive a closed-scope proposal and schedule within 48 hours.',
    diagnostic: {
      recommended: 'Recommended starting point',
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
      body: 'If your company has fewer than 20 employees, is looking for reactive day-to-day IT support, or only wants a compliance PDF without fixing real gaps, we are not the right fit.',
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
}
