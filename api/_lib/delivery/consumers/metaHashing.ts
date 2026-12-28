import { createHash } from 'node:crypto'

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

export function hashEmail(email: string): string | null {
  const normalized = email.trim().toLowerCase()
  return normalized ? sha256(normalized) : null
}

export function hashPhone(phone: string): string | null {
  const digits = phone.replace(/\D/g, '')
  return digits ? sha256(digits) : null
}
