import {
  PHONE_PREFIXES,
  type ContactFormErrors,
  type ContactFormValues,
} from '../domain/quizValidation'

import { byId, setText } from './dom'

const FIELD_IDS = {
  nombre: ['quiz-nombre', 'error-nombre'],
  email: ['quiz-email', 'error-email'],
  telefono: ['quiz-telefono', 'error-telefono'],
} as const

type FieldKey = keyof typeof FIELD_IDS

export function fillPhonePrefixes(): void {
  const select = byId<HTMLSelectElement>('quiz-phone-prefix')
  if (!select) {
    return
  }
  const options = PHONE_PREFIXES.map((item) => {
    const option = document.createElement('option')
    option.value = item.code
    option.textContent = item.label
    return option
  })
  select.replaceChildren(...options)
  select.value = '+34'
}

export function setSubmitDisabled(disabled: boolean): void {
  const button = byId<HTMLButtonElement>('quiz-submit')
  if (button) {
    button.disabled = disabled
  }
}

function inputValue(id: string): string {
  return byId<HTMLInputElement>(id)?.value ?? ''
}

export function readContactValues(): ContactFormValues {
  const prefix = byId<HTMLSelectElement>('quiz-phone-prefix')?.value || '+34'
  return {
    nombre: inputValue('quiz-nombre'),
    empresa: inputValue('quiz-empresa'),
    email: inputValue('quiz-email'),
    phonePrefix: prefix,
    phoneNumber: inputValue('quiz-telefono'),
    rol: 'yo',
  }
}

function applyFieldError(key: FieldKey, errors: ContactFormErrors): HTMLInputElement | null {
  const message = errors[key] ?? ''
  const [inputId, errorId] = FIELD_IDS[key]
  const input = byId<HTMLInputElement>(inputId)
  setText(byId(errorId), message)
  if (!input) {
    return null
  }
  input.setAttribute('aria-invalid', message ? 'true' : 'false')
  return message ? input : null
}

export function hasVisibleFieldErrors(): boolean {
  return (Object.keys(FIELD_IDS) as FieldKey[]).some(
    (key) => (byId(FIELD_IDS[key][1])?.textContent?.trim().length ?? 0) > 0
  )
}

export function showFieldErrors(errors: ContactFormErrors, focusFirst = true): void {
  const invalid = (Object.keys(FIELD_IDS) as FieldKey[])
    .map((key) => applyFieldError(key, errors))
    .filter((input): input is HTMLInputElement => input !== null)
  if (focusFirst && invalid[0]) {
    invalid[0].focus()
  }
}
