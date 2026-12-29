import { buildCategories } from './quizCategoryCopy.js'
import type { QuestionFlag, QuestionId } from './quizQuestions.js'

export { buildCategories }

export type QuizAnswers = Record<QuestionId, string>
export type DisqualifyReason = 'menos_20_empleados' | 'entorno_sin_especificar' | null
export type FitLevel = 'critico' | 'alto' | 'medio' | 'no_encaja'
export type ExposureLevel = 'alto' | 'medio' | 'bajo'

export interface ExposureCategory {
  readonly name: string
  readonly score: number
  readonly level: ExposureLevel
  readonly summary: string
}

export interface EvaluatedFactor {
  readonly id: QuestionId | 'rol'
  readonly score: number
  readonly flag: QuestionFlag
  readonly weight: number
  readonly disqualify: boolean
  readonly horasSemana: number
  readonly diasSemana: number
}

export interface QuizEvaluation {
  readonly score: number
  readonly encaja: boolean
  readonly nivel: FitLevel
  readonly horasAnuales: number
  readonly diasLaborablesAnuales: number
  readonly costeOportunidad: number
  readonly disqualifyReason: DisqualifyReason
  readonly entorno_otro: string
  readonly tags: readonly string[]
  readonly categories: readonly ExposureCategory[]
  readonly factors: Readonly<Record<QuestionId | 'rol', EvaluatedFactor>>
}

export function resolveDisqualifyReason(
  answers: QuizAnswers,
  factors: Record<QuestionId | 'rol', EvaluatedFactor>
): DisqualifyReason {
  if (answers.empleados === 'menos_20' || factors.empleados.disqualify) {
    return 'menos_20_empleados'
  }
  if (factors.entorno.disqualify) {
    return 'entorno_sin_especificar'
  }
  return null
}

export function resolveFitLevel(score: number, encaja: boolean): FitLevel {
  if (!encaja) {
    return 'no_encaja'
  }
  if (score >= 80) {
    return 'critico'
  }
  if (score >= 60) {
    return 'alto'
  }
  return 'medio'
}

export function buildTags(
  answers: QuizAnswers,
  encaja: boolean,
  nivel: FitLevel,
  disqualifyReason: DisqualifyReason
): readonly string[] {
  const tags: string[] = [
    encaja ? 'encaja' : 'no_encaja',
    `nivel_${nivel}`,
    `entorno_${answers.entorno}`,
    `empleados_${answers.empleados}`,
  ]
  if (disqualifyReason) {
    tags.push(disqualifyReason)
  }
  return tags
}
