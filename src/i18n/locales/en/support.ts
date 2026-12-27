import type { Dictionary } from '../../dictionary'
import type { esSupport } from '../es/support'

export const enSupport: Pick<Dictionary, keyof typeof esSupport> = {
  faq: {
    cta: 'Still unsure? Book the 30-minute technical call',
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
    cookiePreferences: 'Cookie preferences',
  },
}
