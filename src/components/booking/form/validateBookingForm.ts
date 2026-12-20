import {
  COMPANY_MAX_LENGTH,
  COMPANY_MIN_LENGTH,
  NOTES_MAX_LENGTH,
} from '../../../domain/qualification'
import { NAME_MAX_LENGTH } from '../../../domain/validation'
import type { Dictionary } from '../../../i18n/dictionary'

export function todayMadrid(): string {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Madrid',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  return fmt.format(new Date())
}

export function isValidHours(h: number): boolean {
  return Number.isInteger(h) && h >= 1 && h <= 4
}

/**
 * The name check trims BEFORE the emptiness test (spec 008 Task 1 / 15-design):
 * a whitespace-only name is empty, and `!v.name` alone would let it through. No
 * character allow-list — free-form names, sanitised only where they become a
 * path.
 */
function nameError(dict: Dictionary, name: string): string | undefined {
  const trimmed = name.trim()
  if (trimmed === '') return dict.booking.form.required
  if (trimmed.length > NAME_MAX_LENGTH) return dict.booking.form.nameTooLong
  return undefined
}

function emailError(dict: Dictionary, email: string): string | undefined {
  if (!email) return dict.booking.form.required
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return dict.booking.form.emailInvalid
  return undefined
}

/** Date and slot are both required; one place, so the form keeps one vocabulary. */
function requiredSelectionErrors(dict: Dictionary, v: { date: string; selectedSlot: string }) {
  const e: Record<string, string> = {}
  if (!v.date) e['date'] = dict.booking.form.required
  if (!v.selectedSlot) e['slot'] = dict.booking.form.required
  return e
}

function companyError(dict: Dictionary, company?: string): string | undefined {
  if (company === undefined) return undefined
  const trimmed = company.trim()
  if (trimmed === '') return dict.booking.form.required
  if (trimmed.length < COMPANY_MIN_LENGTH || trimmed.length > COMPANY_MAX_LENGTH) {
    return dict.booking.form.companyInvalid
  }
  return undefined
}

function notesError(dict: Dictionary, notes?: string): string | undefined {
  return notes && notes.trim().length > NOTES_MAX_LENGTH
    ? dict.booking.form.notesTooLong
    : undefined
}

const REQUIRED_QUAL_KEYS = ['companySize', 'environment', 'primaryNeed'] as const

function qualificationErrors(
  dict: Dictionary,
  v: {
    company?: string
    companySize?: string
    environment?: string
    primaryNeed?: string
    notes?: string
  }
): Record<string, string> {
  const e: Record<string, string> = {}
  const compErr = companyError(dict, v.company)
  if (compErr) e['company'] = compErr
  for (const key of REQUIRED_QUAL_KEYS) {
    if (v[key] !== undefined && !v[key]) e[key] = dict.booking.form.required
  }
  const nErr = notesError(dict, v.notes)
  if (nErr) e['notes'] = nErr
  return e
}

export function validateBookingForm(
  dict: Dictionary,
  v: {
    date: string
    selectedSlot: string
    email: string
    hours: number
    name: string
    company?: string
    companySize?: string
    environment?: string
    primaryNeed?: string
    notes?: string
  }
): Record<string, string> {
  const e = { ...requiredSelectionErrors(dict, v), ...qualificationErrors(dict, v) }
  const emailErr = emailError(dict, v.email)
  if (emailErr) e['email'] = emailErr
  const nameErr = nameError(dict, v.name)
  if (nameErr) e['name'] = nameErr
  if (!isValidHours(v.hours)) e['hours'] = dict.booking.form.required
  return e
}
