import type { RolValue } from './quizQuestions.js'

export interface ContactFormValues {
  readonly nombre: string
  readonly empresa: string
  readonly email: string
  readonly phonePrefix: string
  readonly phoneNumber: string
  readonly rol: RolValue | ''
}

export interface ContactFormErrors {
  nombre?: string
  email?: string
  telefono?: string
  rol?: string
}

export const PHONE_PREFIXES = [
  { code: '+34', label: 'ES (+34)' },
  { code: '+351', label: 'PT (+351)' },
  { code: '+33', label: 'FR (+33)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+1', label: 'US (+1)' },
  { code: '+52', label: 'MX (+52)' },
  { code: '+57', label: 'CO (+57)' },
  { code: '+54', label: 'AR (+54)' },
] as const

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validatePhone(phoneNumber: string, requiresPhone: boolean): string | undefined {
  const digits = phoneNumber.replace(/[^\d]/g, '')
  if (!digits) {
    return requiresPhone
      ? 'Indica un teléfono de contacto para coordinar el diagnóstico.'
      : undefined
  }
  if (digits.length < 6) {
    return 'Introduce un número de teléfono válido.'
  }
  return undefined
}

export function validateContactForm(
  values: ContactFormValues,
  requiresPhone: boolean
): ContactFormErrors {
  const errors: ContactFormErrors = {}
  if (!values.nombre.trim()) {
    errors.nombre = 'Indica tu nombre.'
  }
  if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = 'Introduce un email corporativo válido.'
  }
  const phoneErr = validatePhone(values.phoneNumber, requiresPhone)
  if (phoneErr) {
    errors.telefono = phoneErr
  }
  if (!values.rol) {
    errors.rol = 'Selecciona tu rol en la decisión.'
  }
  return errors
}

export function formatInternationalPhone(prefix: string, phoneNumber: string): string {
  const clean = phoneNumber.trim()
  if (!clean) {
    return ''
  }
  return clean.startsWith('+') ? clean : `${prefix} ${clean}`
}

export function toSafeHttpsUrl(raw?: string): string | null {
  const trimmed = raw?.trim() ?? ''
  if (!trimmed) {
    return null
  }
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' ? parsed.toString() : null
  } catch {
    return null
  }
}
