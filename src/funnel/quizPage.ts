import { createIdempotencyKey } from '../domain/idempotencyKey'
import { captureAttribution } from '../domain/quizTracking'
import { formatInternationalPhone, validateContactForm } from '../domain/quizValidation'

import { ESPERA_INFORME_MS } from './config'
import { mountConsentBanner } from './consentBanner'
import { byId } from './dom'
import { evento } from './events'
import { browserNavigate, type NavigateFn } from './navigation'
import { bootPixel } from './pixel'
import {
  createQuizState,
  handleBack,
  handleExitBack,
  renderCurrent,
  type QuizContext,
} from './quizFlow'
import { dispatchQuizPayload, prepareQuizSubmission } from './quizPageSubmit'
import {
  fillPhonePrefixes,
  readContactValues,
  setSubmitDisabled,
  showFieldErrors,
  showViews,
} from './quizPageView'
import type { QuizPayloadInput } from './quizPayload'

import './funnel.css'
import './funnelForms.css'
import './quizPage.css'

export interface QuizPageOptions {
  readonly navigate?: NavigateFn
  readonly fetchImpl?: typeof fetch
}

function collectValidContact(): { contact: QuizPayloadInput['contact'] } | null {
  const values = readContactValues()
  const errors = validateContactForm(values, true, 'es')
  showFieldErrors({ nombre: errors.nombre, email: errors.email, telefono: errors.telefono })
  if (errors.nombre || errors.email || errors.telefono) {
    return null
  }
  return {
    contact: {
      nombre: values.nombre.trim(),
      empresa: values.empresa.trim(),
      email: values.email.trim(),
      telefono: formatInternationalPhone(values.phonePrefix, values.phoneNumber),
    },
  }
}

function submitValidated(ctx: QuizContext, contact: QuizPayloadInput['contact']): void {
  ctx.state.submitting = true
  setSubmitDisabled(true)
  showViews('prep-screen')
  evento('QuizFormularioEnviado')
  const outcome = prepareQuizSubmission({
    answers: ctx.state.answers,
    contact,
    eventSourceUrl: window.location.href,
  })
  void dispatchQuizPayload(outcome.payload, {
    fetchImpl: ctx.fetchImpl,
    idempotencyKey: createIdempotencyKey(),
  })
  setTimeout(() => ctx.navigate('/resultado'), ESPERA_INFORME_MS)
}

function handleSubmit(event: Event, ctx: QuizContext): void {
  event.preventDefault()
  if (ctx.state.submitting) {
    return
  }
  const collected = collectValidContact()
  if (!collected) {
    return
  }
  submitValidated(ctx, collected.contact)
}

function bindHandlers(ctx: QuizContext): void {
  byId('back-btn')?.addEventListener('click', () => handleBack(ctx))
  byId('exit-back')?.addEventListener('click', () => handleExitBack(ctx))
  byId('form-back')?.addEventListener('click', () => handleBack(ctx))
  byId('quiz-form')?.addEventListener('submit', (event) => handleSubmit(event, ctx))
}

export function initQuizPage(options: QuizPageOptions = {}): void {
  if (!byId('quiz-app')) {
    return
  }
  captureAttribution()
  bootPixel()
  mountConsentBanner()
  fillPhonePrefixes()
  const ctx: QuizContext = {
    state: createQuizState(),
    navigate: options.navigate ?? browserNavigate,
    fetchImpl: options.fetchImpl,
  }
  bindHandlers(ctx)
  renderCurrent(ctx)
}

if (typeof document !== 'undefined' && byId('quiz-app')) {
  initQuizPage()
}
