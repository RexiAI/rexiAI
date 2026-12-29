import type { RolValue } from './quizQuestions.js'
import { collectFactors } from './quizScoringFactors.js'
import {
  buildCategories,
  buildTags,
  resolveDisqualifyReason,
  resolveFitLevel,
  type QuizAnswers,
  type QuizEvaluation,
} from './quizScoringReport.js'

export {
  type DisqualifyReason,
  type EvaluatedFactor,
  type ExposureCategory,
  type ExposureLevel,
  type FitLevel,
  type QuizAnswers,
  type QuizEvaluation,
} from './quizScoringReport.js'

const WEEKS_PER_YEAR = 48
const HOURS_PER_WORKDAY = 8
const HOURLY_OPPORTUNITY_EUR = 50
const QUALIFICATION_THRESHOLD = 40
const SINGLE_RED_FLAG_CAP = 38
const MULTI_RED_FLAG_CAP = 20

export function applyScoreCaps(
  rawScore: number,
  redFlags: number,
  hasDisqualifier: boolean
): number {
  if (hasDisqualifier) {
    return 0
  }
  const rounded = Math.round(rawScore)
  if (redFlags >= 2) {
    return Math.min(rounded, MULTI_RED_FLAG_CAP)
  }
  if (redFlags === 1) {
    return Math.min(rounded, SINGLE_RED_FLAG_CAP)
  }
  return rounded
}

export function isQualified(score: number, hasDisqualifier: boolean): boolean {
  return !hasDisqualifier && score >= QUALIFICATION_THRESHOLD
}

export function evaluateQuiz(
  answers: QuizAnswers,
  rol: RolValue,
  entornoOtro = ''
): QuizEvaluation {
  const trimmedEntornoOtro = answers.entorno === 'otro' ? entornoOtro.trim() : ''
  const factors = collectFactors(answers, rol, trimmedEntornoOtro)
  const factorList = Object.values(factors)
  const rawScore = factorList.reduce((acc, item) => acc + item.score * item.weight, 0)
  const hasDisqualifier = factorList.some((item) => item.disqualify)
  const redFlags = factorList.filter((item) => item.flag === 'red').length
  const score = applyScoreCaps(rawScore, redFlags, hasDisqualifier)
  const encaja = isQualified(score, hasDisqualifier)
  const disqualifyReason = resolveDisqualifyReason(answers, factors)
  const nivel = resolveFitLevel(score, encaja)
  const horasAnuales = Math.round(factors.horas_manuales.horasSemana * WEEKS_PER_YEAR)

  return {
    score,
    encaja,
    nivel,
    horasAnuales,
    diasLaborablesAnuales: Math.round(horasAnuales / HOURS_PER_WORKDAY),
    costeOportunidad: horasAnuales * HOURLY_OPPORTUNITY_EUR,
    disqualifyReason,
    entorno_otro: trimmedEntornoOtro,
    tags: buildTags(answers, encaja, nivel, disqualifyReason),
    categories: buildCategories(factors, answers, trimmedEntornoOtro),
    factors,
  }
}
