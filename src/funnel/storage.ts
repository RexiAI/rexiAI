import { defaultStorage, type StorageLike } from '../domain/quizAttributionStore'

import { APPOINTMENT_STORAGE_KEY, RESULT_STORAGE_KEY } from './config'
import type { FunnelAnswers } from './quizQuestions'
import type { FunnelLevel, FunnelPriority } from './quizScoring'

export interface FunnelStoredResult {
  readonly name: string
  readonly email: string
  readonly phone: string
  readonly company: string
  readonly score: number
  readonly encaja: boolean
  readonly conFecha: boolean
  readonly costeTotal: number
  readonly horasAnio: number
  readonly hasDisqualifier: boolean
  readonly redFlags: number
  readonly orangeFlags: number
  readonly fbp: string
  readonly fbc: string
  readonly fbclid: string
  readonly answers: FunnelAnswers
  readonly nivel?: FunnelLevel
  readonly prioridad?: FunnelPriority
  readonly diasLaborables?: number
}

export interface FunnelAppointment {
  readonly inicio: string
}

interface StorageHost {
  localStorage?: StorageLike
}

function storageOrNull(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) {
    return storage
  }
  try {
    return defaultStorage() ?? (globalThis as unknown as StorageHost).localStorage ?? null
  } catch {
    return null
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function hasValidEmail(rec: Record<string, unknown>): boolean {
  return typeof rec.email === 'string' && rec.email.trim().length > 0
}

function isValidStoredResult(value: unknown): value is FunnelStoredResult {
  if (!isRecord(value)) {
    return false
  }
  return (
    hasValidEmail(value) && typeof value.encaja === 'boolean' && typeof value.score === 'number'
  )
}

function readJson(store: StorageLike | null, key: string): unknown {
  if (!store) {
    return null
  }
  try {
    const raw = store.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeJson(store: StorageLike | null, key: string, value: unknown): void {
  if (!store) {
    return
  }
  try {
    store.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage failures in restricted browser contexts.
  }
}

export function saveFunnelResult(result: FunnelStoredResult, storage?: StorageLike | null): void {
  writeJson(storageOrNull(storage), RESULT_STORAGE_KEY, result)
}

export function readFunnelResult(storage?: StorageLike | null): FunnelStoredResult | null {
  const parsed = readJson(storageOrNull(storage), RESULT_STORAGE_KEY)
  return isValidStoredResult(parsed) ? parsed : null
}

function isValidAppointment(value: unknown): value is FunnelAppointment {
  if (!isRecord(value)) {
    return false
  }
  return typeof value.inicio === 'string' && value.inicio.trim().length > 0
}

export function saveAppointment(
  appointment: FunnelAppointment,
  storage?: StorageLike | null
): void {
  writeJson(storageOrNull(storage), APPOINTMENT_STORAGE_KEY, appointment)
}

export function readAppointment(storage?: StorageLike | null): FunnelAppointment | null {
  const parsed = readJson(storageOrNull(storage), APPOINTMENT_STORAGE_KEY)
  return isValidAppointment(parsed) ? parsed : null
}
