import type { QuizLocale } from '../domain/quizTypes'

export interface QuizCopy {
  readonly documentTitle: string
  readonly eyebrow: string
  readonly titleLead: string
  readonly titleBold: string
  readonly subtitle: string
  readonly progressPrefix: string
  readonly progressFinal: string
  readonly progressFinalAria: string
  readonly progressQuestion: (step: number, total: number) => string
  readonly progressAria: (step: number, total: number) => string
  readonly customEnvLabel: string
  readonly customEnvPlaceholder: string
  readonly continueBtn: string
  readonly prevQuestion: string
  readonly contactTitle: string
  readonly contactSubtitle: string
  readonly backBtn: string
  readonly submitBtn: string
  readonly submittingBtn: string
  readonly rgpdLead: string
  readonly rgpdLink: string
  readonly nameLabel: string
  readonly companyLabel: string
  readonly emailLabel: string
  readonly phoneRequiredLabel: string
  readonly phoneOptionalLabel: string
  readonly phonePrefixAria: string
  readonly rolLabel: string
  readonly rolPlaceholder: string
}

export const QUIZ_COPY: Readonly<Record<QuizLocale, QuizCopy>> = {
  es: {
    documentTitle: 'Diagnóstico DLP y Automatización · RexiAI',
    eyebrow: 'DIAGNÓSTICO GRATUITO DE FUGA DE DATOS Y AUTOMATIZACIÓN',
    titleLead: 'Descubre cuánto dinero estáis perdiendo',
    titleBold: 'por fugas de datos y procesos manuales',
    subtitle:
      '5 preguntas · 1 minuto · te llevas la cifra en pantalla, en euros y con tus propios números',
    progressPrefix: 'TU DIAGNÓSTICO',
    progressFinal: 'Último paso',
    progressFinalAria: 'Último paso del diagnóstico',
    progressQuestion: (step, total) => `Pregunta ${step} de ${total}`,
    progressAria: (step, total) => `Progreso: pregunta ${step} de ${total}`,
    customEnvLabel: 'Cuéntanos qué entorno usáis para evaluarlo',
    customEnvPlaceholder: 'Ej.: Servidores on-premise + Nextcloud, AWS WorkDocs...',
    continueBtn: 'Continuar',
    prevQuestion: '← Pregunta anterior',
    contactTitle: '¿A dónde te mandamos el informe?',
    contactSubtitle:
      'Te mostramos al instante el coste anual estimado, tus horas perdidas y las 4 áreas críticas de tu entorno.',
    backBtn: '← Volver',
    submitBtn: 'Ver mi informe →',
    submittingBtn: 'Calculando informe...',
    rgpdLead:
      'Responsable: RexiAI · Finalidad: preparar y enviarte tu diagnóstico · Puedes ejercer tus derechos según nuestra',
    rgpdLink: 'Política de privacidad',
    nameLabel: 'Nombre *',
    companyLabel: 'Empresa (opcional)',
    emailLabel: 'Email corporativo *',
    phoneRequiredLabel: 'Teléfono *',
    phoneOptionalLabel: 'Teléfono (opcional)',
    phonePrefixAria: 'Prefijo internacional',
    rolLabel: '¿Quién toma la decisión sobre seguridad y automatización? *',
    rolPlaceholder: 'Selecciona una opción',
  },
  en: {
    documentTitle: 'DLP & Automation Diagnostic · RexiAI',
    eyebrow: 'FREE DATA LEAKAGE & AUTOMATION DIAGNOSTIC',
    titleLead: 'Discover how much money you are losing',
    titleBold: 'to data leaks and manual processes',
    subtitle:
      '5 questions · 1 minute · get your figure on screen, in euros and with your own numbers',
    progressPrefix: 'YOUR DIAGNOSTIC',
    progressFinal: 'Final step',
    progressFinalAria: 'Final step of the diagnostic',
    progressQuestion: (step, total) => `Question ${step} of ${total}`,
    progressAria: (step, total) => `Progress: question ${step} of ${total}`,
    customEnvLabel: 'Tell us which environment you use so we can assess it',
    customEnvPlaceholder: 'e.g. On-premise servers + Nextcloud, AWS WorkDocs...',
    continueBtn: 'Continue',
    prevQuestion: '← Previous question',
    contactTitle: 'Where should we send your report?',
    contactSubtitle:
      'We immediately show your estimated annual cost, lost hours, and the 4 critical areas of your environment.',
    backBtn: '← Back',
    submitBtn: 'See my report →',
    submittingBtn: 'Calculating report...',
    rgpdLead:
      'Controller: RexiAI · Purpose: prepare and send your diagnostic · You can exercise your rights under our',
    rgpdLink: 'Privacy policy',
    nameLabel: 'Name *',
    companyLabel: 'Company (optional)',
    emailLabel: 'Work email *',
    phoneRequiredLabel: 'Phone *',
    phoneOptionalLabel: 'Phone (optional)',
    phonePrefixAria: 'International dial code',
    rolLabel: 'Who decides on security and automation? *',
    rolPlaceholder: 'Select an option',
  },
}
