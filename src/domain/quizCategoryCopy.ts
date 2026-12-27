import type { QuestionId, QuizLocale } from './quizTypes.js'

type ExposureLevel = 'alto' | 'medio' | 'bajo'

export interface CategorySummaryItem {
  readonly name: string
  readonly score: number
  readonly level: ExposureLevel
  readonly summary: string
}

const ENV_SUMMARIES: Readonly<Record<QuizLocale, Record<string, string>>> = {
  es: {
    m365: 'Visibilidad, permisos y controles técnicos sobre Microsoft 365 (SharePoint, OneDrive, Teams, Purview).',
    google: 'Controles técnicos y gobierno de permisos en Google Workspace (Drive, Gmail, Docs).',
    mixto:
      'Gobierno unificado de accesos y permisos entre Microsoft 365 y Google Workspace en tu tenant.',
  },
  en: {
    m365: 'Visibility, permissions, and technical controls across Microsoft 365 (SharePoint, OneDrive, Teams, Purview).',
    google:
      'Technical controls and permission governance across Google Workspace (Drive, Gmail, Docs).',
    mixto:
      'Unified access and permission governance across Microsoft 365 and Google Workspace tenants.',
  },
}

const COMPLIANCE_SUMMARIES: Readonly<Record<QuizLocale, Record<string, string>>> = {
  es: {
    exigencia_normativa:
      'Presión directa por auditorías, clientes o normativas (ISO 27001, NIS2, ENS, RGPD).',
    contratos_sensibles:
      'Protección de contratos, nóminas y datos críticos ante fugas o salida de empleados clave.',
  },
  en: {
    exigencia_normativa:
      'Direct pressure from audits, clients, or regulations (ISO 27001, NIS2, ENS, GDPR).',
    contratos_sensibles:
      'Protection of contracts, payroll, and critical data against leaks or key employee departures.',
  },
}

const DEFAULT_COMPLIANCE_SUMMARY: Readonly<Record<QuizLocale, string>> = {
  es: 'Nivel de exposición regulatoria, contractual y exigencia de clientes B2B.',
  en: 'Level of regulatory, contractual, and B2B client compliance exposure.',
}

const CATEGORY_TEXT: Readonly<
  Record<
    QuizLocale,
    {
      env: string
      ai: string
      aiSummary: string
      compliance: string
      load: string
      loadSummary: string
    }
  >
> = {
  es: {
    env: 'Entorno corporativo',
    ai: 'Fuga en IA y canales externos',
    aiSummary:
      'Exposición de datos corporativos al pegarlos en IA pública (ChatGPT, Claude, Gemini) o compartirlos sin control.',
    compliance: 'Cumplimiento y brechas',
    load: 'Carga manual y escala',
    loadSummary:
      'Horas semanales perdidas en tareas manuales repetitivas y escala operativa del equipo.',
  },
  en: {
    env: 'Corporate environment',
    ai: 'AI & external channel leakage',
    aiSummary:
      'Exposure of corporate data pasted into public AI (ChatGPT, Claude, Gemini) or shared without controls.',
    compliance: 'Compliance & breaches',
    load: 'Manual load & scale',
    loadSummary: 'Weekly hours lost to repetitive manual tasks and operational team scale.',
  },
}

function toExposureLevel(score: number): ExposureLevel {
  if (score >= 75) return 'alto'
  if (score >= 45) return 'medio'
  return 'bajo'
}

export function envSummary(
  entorno: string,
  entornoOtro: string,
  locale: QuizLocale = 'es'
): string {
  const byLocale = ENV_SUMMARIES[locale]
  if (byLocale[entorno]) return byLocale[entorno]
  if (locale === 'en') {
    const label = entornoOtro ? `your environment (${entornoOtro})` : 'your corporate environment'
    return `Assessment of technical controls, permissions, and governance in ${label}.`
  }
  const label = entornoOtro ? `tu entorno (${entornoOtro})` : 'tu entorno corporativo'
  return `Evaluación de controles técnicos, permisos y gobierno en ${label}.`
}

export function complianceSummary(normativa: string, locale: QuizLocale = 'es'): string {
  return COMPLIANCE_SUMMARIES[locale][normativa] ?? DEFAULT_COMPLIANCE_SUMMARY[locale]
}

function readAnswer(answers: Record<QuestionId, string> | undefined, id: QuestionId): string {
  return answers?.[id] ?? ''
}

export function buildCategories(
  factors: Record<QuestionId | 'rol', { readonly score: number }>,
  answers?: Record<QuestionId, string>,
  entornoOtro = '',
  locale: QuizLocale = 'es'
): readonly CategorySummaryItem[] {
  const text = CATEGORY_TEXT[locale]
  const envScore = factors.entorno.score
  const aiScore = factors.ia_confidencial.score
  const compScore = factors.normativa_brechas.score
  const loadScore = Math.round((factors.horas_manuales.score + factors.empleados.score) / 2)

  return [
    {
      name: text.env,
      score: envScore,
      level: toExposureLevel(envScore),
      summary: envSummary(readAnswer(answers, 'entorno'), entornoOtro, locale),
    },
    {
      name: text.ai,
      score: aiScore,
      level: toExposureLevel(aiScore),
      summary: text.aiSummary,
    },
    {
      name: text.compliance,
      score: compScore,
      level: toExposureLevel(compScore),
      summary: complianceSummary(readAnswer(answers, 'normativa_brechas'), locale),
    },
    {
      name: text.load,
      score: loadScore,
      level: toExposureLevel(loadScore),
      summary: text.loadSummary,
    },
  ]
}
