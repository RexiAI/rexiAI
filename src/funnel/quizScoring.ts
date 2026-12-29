import {
  COSTE_MINIMO,
  CORTE_ENCAJA,
  HORAS_JORNADA,
  MULTI_RED_FLAG_CAP,
  SEMANAS_ANIO,
  SINGLE_RED_FLAG_CAP,
  TARIFA_HORA,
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

export interface FunnelScore {
  readonly score: number
  readonly encaja: boolean
  readonly nivel: FunnelLevel
  readonly horasAnio: number
  readonly diasLaborables: number
  readonly coste: number
  readonly conFecha: boolean
  readonly prioridad: FunnelPriority
  readonly redFlags: number
  readonly orangeFlags: number
}

const TOTAL_PESOS = Object.values(PESOS).reduce((sum, weight) => sum + weight, 0)

export function applyScoreCaps(rawScore: number, redFlags: number): number {
  const rounded = Math.round(rawScore)
  if (redFlags >= 2) {
    return Math.min(rounded, MULTI_RED_FLAG_CAP)
  }
  if (redFlags === 1) {
    return Math.min(rounded, SINGLE_RED_FLAG_CAP)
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

function computeCost(answers: FunnelAnswers): {
  horasAnio: number
  diasLaborables: number
  coste: number
} {
  const semana = findOption('volumen', answers.volumen)?.semana ?? 0
  const minutos = findOption('tiempo', answers.tiempo)?.minutos ?? 0
  const horasAnio = Math.round(((semana * minutos) / 60) * SEMANAS_ANIO)
  return {
    horasAnio,
    diasLaborables: Math.round(horasAnio / HORAS_JORNADA),
    coste: horasAnio * TARIFA_HORA,
  }
}

function resolveLevel(score: number): FunnelLevel {
  if (score >= 80) return 'critico'
  if (score >= 60) return 'alto'
  if (score >= 40) return 'medio'
  return 'no_encaja'
}

function isHighOption(id: 'volumen' | 'equipo', value: string): boolean {
  return Boolean(findOption(id, value)?.alto)
}

function resolvePriority(input: {
  encaja: boolean
  conFecha: boolean
  answers: FunnelAnswers
}): FunnelPriority {
  if (!input.encaja || !input.conFecha) {
    return 'normal'
  }
  const high =
    isHighOption('volumen', input.answers.volumen) && isHighOption('equipo', input.answers.equipo)
  return high ? 'alta' : 'normal'
}

export function calcular(answers: FunnelAnswers): FunnelScore {
  const redFlags = countFlags(answers, 'red')
  const orangeFlags = countFlags(answers, 'orange')
  const { horasAnio, diasLaborables, coste } = computeCost(answers)
  let score = applyScoreCaps(weightedScore(answers), redFlags)
  if (coste < COSTE_MINIMO) {
    score = Math.min(score, SINGLE_RED_FLAG_CAP)
  }
  const encaja = isQualified(score)
  const conFecha = Boolean(findOption('urgencia', answers.urgencia)?.conFecha)
  const prioridad = resolvePriority({ encaja, conFecha, answers })
  return {
    score,
    encaja,
    nivel: resolveLevel(score),
    horasAnio,
    diasLaborables,
    coste,
    conFecha,
    prioridad,
    redFlags,
    orangeFlags,
  }
}
