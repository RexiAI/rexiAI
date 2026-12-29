import type { QuizLocale } from '../domain/quizTypes'

export interface ResultQualifiedCopy {
  readonly documentTitle: string
  readonly badgeCritical: (score: number) => string
  readonly badgeHigh: (score: number) => string
  readonly badgeMedium: (score: number) => string
  readonly verdictCritical: (name: string) => string
  readonly verdictHigh: (name: string) => string
  readonly verdictMedium: (name: string) => string
  readonly heroSubtitle: string
  readonly metricCostLabel: (weekly: string) => string
  readonly metricHoursLabel: (weekly: string) => string
  readonly metricDaysLabel: string
  readonly metricScoreLabel: string
  readonly categoriesTitle: string
  readonly vslTitle: string
  readonly vslIframeTitle: string
  readonly calendarTitle: string
  readonly calendarPromise: string
  readonly calendarIframeTitle: string
}

export const RESULT_QUALIFIED_COPY: Readonly<Record<QuizLocale, ResultQualifiedCopy>> = {
  es: {
    documentTitle: 'Resultado de tu diagnóstico · RexiAI',
    badgeCritical: (score) => `Riesgo crítico · ${score}/100`,
    badgeHigh: (score) => `Prioridad alta · ${score}/100`,
    badgeMedium: (score) => `Prioridad media · ${score}/100`,
    verdictCritical: (name) =>
      `${name ? `${name}, tu` : 'Tu'} entorno presenta una exposición crítica que conviene acotar cuanto antes`,
    verdictHigh: (name) =>
      `${name ? `${name}, tu` : 'Tu'} empresa tiene fugas evitables y margen claro de automatización segura`,
    verdictMedium: (name) =>
      `${name ? `${name}, tu` : 'Tu'} entorno encaja para un diagnóstico DLP preventivo en modo lectura`,
    heroSubtitle:
      'Resumen estimado a partir de tus respuestas sobre entorno, uso de IA, cumplimiento y carga manual.',
    metricCostLabel: (weekly) =>
      `coste anual estimado en tareas manuales (~${weekly} h/sem × 48 semanas × 50 €/h)`,
    metricHoursLabel: (weekly) => `horas manuales perdidas al año (~${weekly} h/sem × 48 semanas)`,
    metricDaysLabel: 'días laborables equivalentes',
    metricScoreLabel: 'índice de exposición',
    categoriesTitle: 'Las 4 áreas de exposición evaluadas',
    vslTitle: 'Cómo funciona el diagnóstico en modo lectura (3 min)',
    vslIframeTitle: 'Vídeo explicativo del diagnóstico RexiAI',
    calendarTitle: 'Reserva tu sesión de diagnóstico',
    calendarPromise: 'Gratuita · 30 min · Diagnóstico DLP (modo lectura, auditor CISSP)',
    calendarIframeTitle: 'Reservar sesión de diagnóstico en Cal.com',
  },
  en: {
    documentTitle: 'Your diagnostic result · RexiAI',
    badgeCritical: (score) => `Critical risk · ${score}/100`,
    badgeHigh: (score) => `High priority · ${score}/100`,
    badgeMedium: (score) => `Medium priority · ${score}/100`,
    verdictCritical: (name) =>
      `${name ? `${name}, your` : 'Your'} environment shows critical exposure that should be contained as soon as possible`,
    verdictHigh: (name) =>
      `${name ? `${name}, your` : 'Your'} company has avoidable leaks and clear room for secure automation`,
    verdictMedium: (name) =>
      `${name ? `${name}, your` : 'Your'} environment fits a preventive read-only DLP diagnostic`,
    heroSubtitle:
      'Estimated summary based on your answers about environment, AI usage, compliance, and manual load.',
    metricCostLabel: (weekly) =>
      `estimated annual cost of manual tasks (~${weekly} h/week × 48 weeks × 50 €/h)`,
    metricHoursLabel: (weekly) => `manual hours lost per year (~${weekly} h/week × 48 weeks)`,
    metricDaysLabel: 'equivalent working days',
    metricScoreLabel: 'exposure score',
    categoriesTitle: 'The 4 evaluated exposure areas',
    vslTitle: 'How the read-only diagnostic works (3 min)',
    vslIframeTitle: 'RexiAI diagnostic explainer video',
    calendarTitle: 'Book your diagnostic session',
    calendarPromise: 'Free · 30 min · DLP diagnostic (read-only, CISSP auditor)',
    calendarIframeTitle: 'Book diagnostic session on Cal.com',
  },
}
