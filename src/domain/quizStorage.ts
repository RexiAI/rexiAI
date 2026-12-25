import type { RolValue } from './quizQuestions.js'
import type {
  DisqualifyReason,
  ExposureCategory,
  FitLevel,
  QuizAnswers,
  QuizEvaluation,
} from './quizScoring.js'
import type { StorageLike } from './quizTracking.js'

export const RESULT_STORAGE_KEY = 'diag_result'

export interface QuizContactSummary {
  readonly nombre: string
  readonly empresa: string
  readonly email: string
  readonly telefono: string
}

export interface StoredQuizResult {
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
  readonly answers: QuizAnswers
  readonly rol: RolValue
  readonly contact: QuizContactSummary
  readonly createdAt: string
}

interface StorageHost {
  localStorage?: StorageLike
}

function defaultStorage(): StorageLike | null {
  try {
    return (globalThis as unknown as StorageHost).localStorage ?? null
  } catch {
    return null
  }
}

export function buildStoredQuizResult(
  evaluation: QuizEvaluation,
  answers: QuizAnswers,
  rol: RolValue,
  contact: QuizContactSummary,
): StoredQuizResult {
  return {
    score: evaluation.score,
    encaja: evaluation.encaja,
    nivel: evaluation.nivel,
    horasAnuales: evaluation.horasAnuales,
    diasLaborablesAnuales: evaluation.diasLaborablesAnuales,
    costeOportunidad: evaluation.costeOportunidad,
    disqualifyReason: evaluation.disqualifyReason,
    entorno_otro: evaluation.entorno_otro,
    tags: evaluation.tags,
    categories: evaluation.categories,
    answers,
    rol,
    contact,
    createdAt: new Date().toISOString(),
  }
}

export function saveQuizResult(result: StoredQuizResult, storage?: StorageLike | null): void {
  const store = storage === undefined ? defaultStorage() : storage
  if (!store) {
    return
  }
  try {
    store.setItem(RESULT_STORAGE_KEY, JSON.stringify(result))
  } catch {
    // Ignore storage failures in private browsing contexts.
  }
}

function isValidCategory(item: unknown): boolean {
  if (!item || typeof item !== 'object') {
    return false
  }
  const cat = item as Record<string, unknown>
  return (
    typeof cat.name === 'string' &&
    typeof cat.score === 'number' &&
    typeof cat.level === 'string' &&
    typeof cat.summary === 'string'
  )
}

function hasValidNumericMetrics(rec: Record<string, unknown>): boolean {
  return (
    typeof rec.score === 'number' &&
    typeof rec.horasAnuales === 'number' &&
    typeof rec.diasLaborablesAnuales === 'number' &&
    typeof rec.costeOportunidad === 'number'
  )
}

function hasValidCategories(categories: unknown): boolean {
  return Array.isArray(categories) && categories.every(isValidCategory)
}

function isValidDisqualifyReason(reason: unknown): boolean {
  return reason === null || typeof reason === 'string'
}

function isValidStoredResult(value: unknown): value is StoredQuizResult {
  if (!value || typeof value !== 'object') {
    return false
  }
  const rec = value as Record<string, unknown>
  return (
    hasValidNumericMetrics(rec) &&
    typeof rec.encaja === 'boolean' &&
    isValidDisqualifyReason(rec.disqualifyReason) &&
    hasValidCategories(rec.categories)
  )
}

export function readQuizResult(storage?: StorageLike | null): StoredQuizResult | null {
  const store = storage === undefined ? defaultStorage() : storage
  if (!store) {
    return null
  }
  try {
    const raw = store.getItem(RESULT_STORAGE_KEY)
    if (!raw) {
      return null
    }
    const parsed: unknown = JSON.parse(raw)
    return isValidStoredResult(parsed) ? parsed : null
  } catch {
    return null
  }
}
