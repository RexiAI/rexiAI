import { complianceSummary, envSummary } from './quizCategoryCopy.js'
import type { QuestionFlag, QuestionId } from './quizQuestions.js'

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

function toExposureLevel(score: number): ExposureLevel {
  if (score >= 75) {
    return 'alto'
  }
  if (score >= 45) {
    return 'medio'
  }
  return 'bajo'
}

export function buildCategories(
  factors: Record<QuestionId | 'rol', EvaluatedFactor>,
  answers?: QuizAnswers,
  entornoOtro = ''
): readonly ExposureCategory[] {
  const envScore = Math.round((factors.entorno.score + factors.ia_confidencial.score) / 2)
  const shareScore = factors.frecuencia_fuga.score
  const compScore = factors.normativa_brechas.score
  const loadScore = Math.round((factors.horas_manuales.score + factors.empleados.score) / 2)

  return [
    {
      name: 'Entorno y control IA',
      score: envScore,
      level: toExposureLevel(envScore),
      summary: envSummary(answers?.entorno ?? '', entornoOtro),
    },
    {
      name: 'Exposición y compartición',
      score: shareScore,
      level: toExposureLevel(shareScore),
      summary:
        'Uso de medios no controlados (enlaces abiertos, correo externo, WhatsApp o canales de terceros).',
    },
    {
      name: 'Cumplimiento y brechas',
      score: compScore,
      level: toExposureLevel(compScore),
      summary: complianceSummary(answers?.normativa_brechas ?? ''),
    },
    {
      name: 'Carga manual y tamaño',
      score: loadScore,
      level: toExposureLevel(loadScore),
      summary:
        'Horas semanales perdidas en tareas manuales repetitivas y escala operativa del equipo.',
    },
  ]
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
