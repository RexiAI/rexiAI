import {
  PHONE_PREFIXES,
  type ContactFormErrors,
  type ContactFormValues,
} from '../domain/quizValidation'

import { byId, setHidden, setText } from './dom'
import type { QuizOption, QuizQuestion } from './quizQuestions'

export type FunnelView =
  'progress' | 'question-card' | 'exit-screen' | 'form-screen' | 'prep-screen'

const VIEW_IDS: readonly FunnelView[] = [
  'progress',
  'question-card',
  'exit-screen',
  'form-screen',
  'prep-screen',
]

const FIELD_IDS = {
  nombre: ['quiz-nombre', 'error-nombre'],
  email: ['quiz-email', 'error-email'],
  telefono: ['quiz-telefono', 'error-telefono'],
} as const

type FieldKey = keyof typeof FIELD_IDS

export function showViews(...visible: FunnelView[]): void {
  for (const id of VIEW_IDS) {
    setHidden(byId(id), !visible.includes(id))
  }
}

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

function buildOption(option: QuizOption, selected: boolean, onPick: () => void): HTMLButtonElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = selected ? 'funnel-option funnel-option--selected' : 'funnel-option'
  button.setAttribute('aria-pressed', selected ? 'true' : 'false')
  const radio = document.createElement('span')
  radio.className = 'funnel-option__radio'
  radio.setAttribute('aria-hidden', 'true')
  const text = document.createElement('span')
  text.className = 'funnel-option__text'
  text.textContent = option.label
  button.append(radio, text)
  button.addEventListener('click', onPick)
  return button
}

function updateProgress(step: number, total: number): void {
  const pct = Math.round((step / total) * 100)
  setText(byId('progress-text'), `Pregunta ${step} de ${total}`)
  setText(byId('progress-pct'), `${pct}%`)
  byId('progress-bar')?.setAttribute('aria-valuenow', String(pct))
  const fill = byId('progress-fill')
  if (fill) {
    fill.style.width = `${pct}%`
  }
}

interface RenderQuestionInput {
  readonly question: QuizQuestion
  readonly stepIndex: number
  readonly total: number
  readonly selected: string
  readonly onSelect: (option: QuizOption) => void
}

export function renderQuestion(input: RenderQuestionInput): void {
  setText(byId('question-title'), input.question.title)
  const options = byId('question-options')
  if (options) {
    options.replaceChildren(
      ...input.question.options.map((option) =>
        buildOption(option, input.selected === option.value, () => input.onSelect(option))
      )
    )
  }
  updateProgress(input.stepIndex + 1, input.total)
  setHidden(byId('back-btn'), input.stepIndex === 0)
}

export function setOptionsLocked(locked: boolean): void {
  byId('question-options')?.classList.toggle('funnel-options--locked', locked)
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

export function showFieldErrors(errors: ContactFormErrors): void {
  let firstInvalid: HTMLInputElement | null = null
  for (const key of Object.keys(FIELD_IDS) as FieldKey[]) {
    const input = applyFieldError(key, errors)
    if (input && !firstInvalid) {
      firstInvalid = input
    }
  }
  firstInvalid?.focus()
}
