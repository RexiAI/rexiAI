import type { QuizMessages } from './quizMessages'

export const QUIZ_EN: QuizMessages = {
  documentTitle: 'DLP & Cloud Security Diagnostic · RexiAI',
  skipToContent: 'Skip to content',
  header: {
    brandLabel: 'RexiAI',
    homeAriaLabel: 'RexiAI — home',
    langGroupAriaLabel: 'Select language',
    esLabel: 'ES',
    enLabel: 'EN',
  },
  hero: {
    titleLead: 'Discover how exposed your data is',
    titleAccent: 'in Microsoft 365 or Google Workspace',
    subtitle: '5 questions · 1 minute · see your exposure index and next steps immediately',
  },
  progress: {
    eyebrow: 'YOUR DIAGNOSTIC',
    stepLabel: (step, total, pct) => `Question ${step} of ${total} · ${pct}%`,
    finalStepLabel: 'Final step · 100%',
    ariaLabel: 'Diagnostic progress',
  },
  optionsAriaLabel: 'Question options',
  backLabel: 'Previous question',
  questions: {
    entorno: {
      title: 'Which workspace platform does your company mainly use?',
      subtitle: 'Select the primary suite where your corporate files and email live.',
      options: {
        m365: 'Microsoft 365 (Teams, SharePoint, OneDrive, Outlook)',
        mixto: 'Mixed (Microsoft 365 + Google Workspace or others)',
        google: 'Google Workspace (Drive, Gmail, Docs)',
        otro: 'Another environment or on-premises servers',
      },
    },
    ia_confidencial: {
      title:
        'How do you currently control confidential data across public AI, shared links, or WhatsApp?',
      subtitle: 'Choose the option that best reflects your real technical controls today.',
      options: {
        sin_controles:
          'The team uses public AI, WhatsApp, or personal email with work files, without technical controls',
        uso_informal: 'It probably happens every week, but we have no visibility or alerts',
        politica_papel: 'We have a written policy, but no real technical blocking',
        controlado: 'Everything is technically restricted with active, audited DLP policies',
      },
    },
    normativa_brechas: {
      title: 'What is driving you to review data security and AI usage right now?',
      subtitle: 'Select the primary trigger behind this review in your organization.',
      options: {
        exigencia_normativa:
          'Regulatory or client pressure (ISO 27001, NIS2, ENS, GDPR, audits, or questionnaires)',
        contratos_sensibles:
          'Deploying Copilot or AI automation, or protecting contracts and key employee offboarding',
        preventivo: 'Internal prevention: getting ahead of an incident, with no external deadline',
        ninguna: 'Not a real priority right now',
      },
    },
    empleados: {
      title: 'How many people currently work at your company?',
      subtitle: 'Helps us size the scope of your workspace and DLP policies.',
      options: {
        mas_150: 'More than 150 people',
        '50_150': 'Between 50 and 150 people',
        '20_50': 'Between 20 and 50 people',
        menos_20: 'Fewer than 20 people',
      },
    },
    urgencia: {
      title: 'What is your target timeline to get this diagnosed and under control?',
      subtitle: 'Tell us when you want to complete the diagnostic and action plan.',
      options: {
        'cuanto-antes': 'As soon as possible (next 30 days)',
        '3-meses': 'Within the next 2–3 months',
        'este-ano': 'Later this year',
        mirando: 'Just exploring / no timeline',
      },
    },
  },
  exit: {
    title: 'We cannot help with this diagnostic yet',
    body: 'This diagnostic is specialized in Microsoft 365 and Google Workspace. If you use another environment, we cannot evaluate your case with these questions.',
    backLabel: 'Go back',
  },
  leadForm: {
    title: 'Where should we send your report?',
    subtitle: 'We show your exposure index immediately and let you book your diagnostic.',
    nameLabel: 'Name *',
    emailLabel: 'Work email *',
    phoneLabel: 'WhatsApp *',
    phonePrefixAria: 'Country dialing code',
    phonePlaceholder: '600 123 456',
    countryLabel: 'Country *',
    countries: {
      ES: 'Spain',
      MX: 'Mexico',
      US: 'United States',
      CO: 'Colombia',
      AR: 'Argentina',
      PT: 'Portugal',
      FR: 'France',
      GB: 'United Kingdom',
      OTHER: 'Other country',
    },
    companyLabel: 'Company (optional)',
    backLabel: 'Back',
    submitLabel: 'View my report →',
    legalLead: 'Controller: RexiAI · Purpose: prepare and send your diagnostic · Read our ',
    legalLink: 'Privacy Policy',
  },
  loading: {
    title: 'Preparing your report',
    steps: [
      'Analyzing your answers',
      'Calculating your exposure level',
      'Preparing your booking calendar',
    ],
  },
  consent: {
    ariaLabel: 'Cookie preferences',
    text: 'We use analytics and ad measurement cookies. You can accept or reject them.',
    rejectLabel: 'Reject',
    acceptLabel: 'Accept',
  },
  pixel: {
    contentName: 'Diagnostico',
  },
}
