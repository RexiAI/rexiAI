import type { QuestionId, RolValue } from '../domain/quizTypes.js'

interface QuestionCopyEn {
  readonly title: string
  readonly subtitle: string
  readonly options: Readonly<Record<string, string>>
}

export const QUIZ_QUESTIONS_EN: Readonly<Record<QuestionId, QuestionCopyEn>> = {
  entorno: {
    title: 'What main work environment does your company use?',
    subtitle: 'Each platform has different leak vectors (permissions, shared links, and email).',
    options: {
      m365: 'Microsoft 365 (Teams, SharePoint, OneDrive, Outlook)',
      google: 'Google Workspace (Drive, Gmail, Docs)',
      mixto: 'Mixed (Microsoft 365 + Google Workspace)',
      otro: 'Other environment / self-hosted servers',
    },
  },
  ia_confidencial: {
    title: 'How do internal data leave your control today (public AI, open links, or WhatsApp)?',
    subtitle:
      'Pasting contracts, payroll, or source code into public AI or sharing via uncontrolled channels sends data outside your company.',
    options: {
      sin_controles:
        'Data are pasted into public AI or sent via WhatsApp/personal email without controls',
      uso_informal: 'It probably happens every week, but we have no visibility or alerts',
      politica_papel: 'We have a written policy, with no technical blocking in place',
      controlado:
        'Everything is technically restricted (corporate AI and controlled permissions only)',
    },
  },
  normativa_brechas: {
    title: 'What regulatory or client pressure does your company face on data protection?',
    subtitle: 'Assesses regulatory or contractual impact in an audit or incident.',
    options: {
      exigencia_normativa: 'Regulatory or client requirement (ISO 27001, NIS2, ENS, GDPR, audits)',
      contratos_sensibles: 'We worry about a leak or a key employee leaving with sensitive data',
      preventivo: 'Somewhat, though we have not prioritized it yet',
      ninguna: 'Not a priority right now',
    },
  },
  horas_manuales: {
    title:
      'How many hours per week does your team lose to repetitive manual tasks or file control?',
    subtitle:
      'Copying data between email/Excel/ERP, preparing audits, or tracking where documents end up.',
    options: {
      mas_10h: 'More than 10 hours per week',
      entre_5_10h: 'Between 5 and 10 hours per week',
      entre_2_5h: 'Between 2 and 5 hours per week',
      menos_2h: 'Less than 2 hours per week',
    },
  },
  empleados: {
    title: 'How many people currently work at your company?',
    subtitle: 'Helps us size the scope and priorities of your diagnostic.',
    options: {
      mas_150: 'More than 150 employees',
      '50_150': 'Between 50 and 150 employees',
      '20_50': 'Between 20 and 50 employees',
      menos_20: 'Fewer than 20 employees',
    },
  },
}

export const ROL_OPTIONS_EN: Readonly<Record<RolValue, string>> = {
  yo: 'Me (Executive / CEO / CIO / CISO / IT Lead)',
  compartido: 'Me, together with partners or leadership',
  influyo: 'Someone else approves the budget',
  solo_informo: 'I propose it to leadership',
}
