import {
  CORTE_ENCAJA,
  MULTI_RED_FLAG_CAP,
  MULTI_ORANGE_FLAG_CAP,
  SINGLE_RED_FLAG_CAP,
} from './config'
import {
  findOption,
  PESOS,
  QUIZ_QUESTIONS,
  type FunnelAnswers,
  type QuestionFlag,
} from './quizQuestions'

export type FunnelLevel = 'critico' | 'alto' | 'medio' | 'no_encaja'
export type FunnelPriority = 'alta' | 'normal'
export type DisqualifyReason = '' | 'menos_20_empleados' | 'entorno_no_soportado'

export interface FunnelScore {
  readonly score: number
  readonly encaja: boolean
  readonly nivel: FunnelLevel
  readonly conFecha: boolean
  readonly prioridad: FunnelPriority
  readonly redFlags: number
  readonly orangeFlags: number
  readonly hasDisqualifier: boolean
  readonly disqualifyReason: DisqualifyReason
}

const TOTAL_PESOS = Object.values(PESOS).reduce((sum, weight) => sum + weight, 0)

export function applyScoreCaps(rawScore: number, redFlags: number, orangeFlags = 0): number {
  const rounded = Math.round(rawScore)
  if (redFlags >= 2) {
    return Math.min(rounded, MULTI_RED_FLAG_CAP)
  }
  if (redFlags === 1) {
    return Math.min(rounded, SINGLE_RED_FLAG_CAP)
  }
  if (orangeFlags >= 2) {
    return Math.min(rounded, MULTI_ORANGE_FLAG_CAP)
  }
  return rounded
}

export function isQualified(score: number): boolean {
  return score >= CORTE_ENCAJA
}

function weightedScore(answers: FunnelAnswers): number {
  let total = 0
  for (const question of QUIZ_QUESTIONS) {
    const option = findOption(question.id, answers[question.id])
    total += (option?.score ?? 0) * PESOS[question.id]
  }
  return total / TOTAL_PESOS
}

function countFlags(answers: FunnelAnswers, flag: QuestionFlag): number {
  let count = 0
  for (const question of QUIZ_QUESTIONS) {
    if (findOption(question.id, answers[question.id])?.flag === flag) {
      count += 1
    }
  }
  return count
}

function resolveLevel(score: number): FunnelLevel {
  if (score >= 80) return 'critico'
  if (score >= 60) return 'alto'
  if (score >= 40) return 'medio'
  return 'no_encaja'
}

function resolveDisqualifyReason(answers: FunnelAnswers): DisqualifyReason {
  if (answers.entorno === 'otro') return 'entorno_no_soportado'
  if (answers.empleados === 'menos_20') return 'menos_20_empleados'
  return ''
}

function resolvePriority(input: {
  encaja: boolean
  conFecha: boolean
  score: number
  entorno: string
}): FunnelPriority {
  if (!input.encaja || !input.conFecha || input.score < 80) {
    return 'normal'
  }
  return input.entorno === 'm365' || input.entorno === 'mixto' ? 'alta' : 'normal'
}

export function calcular(answers: FunnelAnswers): FunnelScore {
  const redFlags = countFlags(answers, 'red')
  const orangeFlags = countFlags(answers, 'orange')
  const score = applyScoreCaps(weightedScore(answers), redFlags, orangeFlags)
  const encaja = isQualified(score)
  const conFecha = Boolean(findOption('urgencia', answers.urgencia)?.conFecha)
  const prioridad = resolvePriority({ encaja, conFecha, score, entorno: answers.entorno })
  return {
    score,
    encaja,
    nivel: resolveLevel(score),
    conFecha,
    prioridad,
    redFlags,
    orangeFlags,
    hasDisqualifier: redFlags > 0,
    disqualifyReason: resolveDisqualifyReason(answers),
  }
}
