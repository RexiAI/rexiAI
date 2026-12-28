import type { QuizLocale } from '../../../src/domain/quizTypes.js'

interface ReasonText {
  readonly heading: string
  readonly body: string
}

export interface VisitorCopy {
  readonly subjectPrefix: string
  readonly eyebrow: string
  readonly headline: (name: string) => string
  readonly disclaimer: string
  readonly costLabel: string
  readonly hoursLabel: string
  readonly levelLabel: string
  readonly scoreLabel: string
  readonly daysLabel: string
  readonly exposureLabel: string
  readonly levelLabels: Readonly<Record<string, string>>
  readonly unknownLevel: string
  readonly qualified: Readonly<{
    critical: (name: string) => string
    high: (name: string) => string
    medium: (name: string) => string
  }>
  readonly reasons: Readonly<
    Record<'menos_20_empleados' | 'entorno_sin_especificar' | 'default', ReasonText>
  >
  readonly footerWhy: string
  readonly footerSite: string
  readonly privacyLabel: string
  readonly preheader: (name: string) => string
}

export const VISITOR_COPY: Readonly<Record<QuizLocale, VisitorCopy>> = {
  es: {
    subjectPrefix: 'Tu diagnóstico RexiAI',
    eyebrow: 'TU DIAGNÓSTICO',
    headline: (name) => (name ? `${name}, tu diagnóstico RexiAI` : 'Hola, tu diagnóstico RexiAI'),
    disclaimer:
      'Este resultado es una estimación calculada a partir de tus propias respuestas, no una auditoría.',
    costLabel: 'COSTE DE OPORTUNIDAD ANUAL',
    hoursLabel: 'Horas manuales perdidas al año',
    levelLabel: 'Nivel',
    scoreLabel: 'Puntuación',
    daysLabel: 'Días laborables equivalentes',
    exposureLabel: 'Índice de exposición',
    levelLabels: {
      critico: 'Riesgo crítico',
      alto: 'Prioridad alta',
      medio: 'Prioridad media',
      no_encaja: 'Sin encaje inmediato',
    },
    unknownLevel: 'Nivel no disponible',
    qualified: {
      critical: (name) =>
        `${name ? `${name}, tu` : 'Tu'} entorno presenta una exposición crítica que conviene acotar cuanto antes`,
      high: (name) =>
        `${name ? `${name}, tu` : 'Tu'} empresa tiene fugas evitables y margen claro de automatización segura`,
      medium: (name) =>
        `${name ? `${name}, tu` : 'Tu'} entorno encaja para un diagnóstico DLP preventivo en modo lectura`,
    },
    reasons: {
      menos_20_empleados: {
        heading: 'Actualmente trabajamos con empresas a partir de 20 empleados',
        body: 'Con menos de 20 empleados (<20 empleados), una auditoría DLP corporativa y despliegue de automatización suele ser sobredimensionada frente a controles básicos de tenant.',
      },
      entorno_sin_especificar: {
        heading: 'Necesitamos conocer tu entorno técnico para evaluar el encaje',
        body: 'Has seleccionado otro entorno sin especificar qué plataforma o servidores propios utilizáis, por lo que no podemos estimar aún la viabilidad técnica del diagnóstico DLP.',
      },
      default: {
        heading: 'En este momento tu prioridad DLP parece baja para una auditoría completa',
        body: 'Según tus respuestas, hoy no existe suficiente exposición o urgencia operativa para justificar un proyecto de auditoría y despliegue DLP.',
      },
    },
    footerWhy:
      'Recibes este correo porque completaste el diagnóstico de RexiAI con tus respuestas.',
    footerSite: 'www.rexi-ai.com',
    privacyLabel: 'Política de privacidad',
    preheader: (name) =>
      name
        ? `${name}, tu diagnóstico RexiAI: coste de oportunidad y resumen de exposición.`
        : 'Tu diagnóstico RexiAI: coste de oportunidad y resumen de exposición.',
  },
  en: {
    subjectPrefix: 'Your RexiAI diagnostic',
    eyebrow: 'YOUR DIAGNOSTIC',
    headline: (name) =>
      name ? `${name}, your RexiAI diagnostic` : 'Hello, your RexiAI diagnostic',
    disclaimer: 'This result is an estimate calculated from your own answers, not an audit.',
    costLabel: 'ANNUAL OPPORTUNITY COST',
    hoursLabel: 'Manual hours lost per year',
    levelLabel: 'Level',
    scoreLabel: 'Score',
    daysLabel: 'Equivalent working days',
    exposureLabel: 'Exposure index',
    levelLabels: {
      critico: 'Critical risk',
      alto: 'High priority',
      medio: 'Medium priority',
      no_encaja: 'Not an immediate fit',
    },
    unknownLevel: 'Unknown level',
    qualified: {
      critical: (name) =>
        `${name ? `${name}, your` : 'Your'} environment shows critical exposure that should be contained as soon as possible`,
      high: (name) =>
        `${name ? `${name}, your` : 'Your'} company has avoidable leaks and clear room for secure automation`,
      medium: (name) =>
        `${name ? `${name}, your` : 'Your'} environment fits a preventive read-only DLP diagnostic`,
    },
    reasons: {
      menos_20_empleados: {
        heading: 'We currently work with companies of 20 or more employees',
        body: 'With fewer than 20 employees (<20 employees), a corporate DLP audit and automation deployment is usually oversized compared to basic tenant controls.',
      },
      entorno_sin_especificar: {
        heading: 'We need to know your technical environment to assess fit',
        body: 'You selected another environment without specifying which platform or self-hosted servers you use, so we cannot yet estimate the technical feasibility of the DLP diagnostic.',
      },
      default: {
        heading: 'Your current DLP priority appears low for a full audit',
        body: 'Based on your answers, there is not currently enough exposure or operational urgency to justify a full DLP audit and deployment project.',
      },
    },
    footerWhy:
      'You received this email because you completed the RexiAI diagnostic with your answers.',
    footerSite: 'www.rexi-ai.com',
    privacyLabel: 'Privacy policy',
    preheader: (name) =>
      name
        ? `${name}, your RexiAI diagnostic: opportunity cost and exposure summary.`
        : 'Your RexiAI diagnostic: opportunity cost and exposure summary.',
  },
}
