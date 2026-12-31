import { createIdempotencyKey } from '../domain/idempotencyKey'
import { captureAttribution } from '../domain/quizTracking'
import { formatInternationalPhone, validateContactForm } from '../domain/quizValidation'
import type { Locale } from '../i18n/dictionary'

import { ESPERA_INFORME_MS } from './config'
import { mountConsentBanner } from './consentBanner'
import { byId } from './dom'
import { evento } from './events'
import { browserNavigate, type NavigateFn } from './navigation'
import { bootPixel } from './pixel'
import { bindAndHydrateCountry, readSelectedCountry } from './quizCountry'
import {
  createQuizState,
  handleBack,
  handleExitBack,
  renderCurrent,
  type QuizContext,
} from './quizFlow'
import {
  fillPhonePrefixes,
  hasVisibleFieldErrors,
  readContactValues,
  setSubmitDisabled,
  showFieldErrors,
} from './quizFormView'
import { applyQuizLocale, resolveQuizLocale } from './quizLocale'
import { applyStaticQuizCopy } from './quizPageI18n'
import { dispatchQuizPayload, prepareQuizSubmission } from './quizPageSubmit'
import { showViews, updateFinalProgress } from './quizPageView'
import type { QuizPayloadInput } from './quizPayload'

import './funnel.css'
import './funnelForms.css'
import './quizHeader.css'
import './quizPage.css'

export interface QuizPageOptions {
  readonly navigate?: NavigateFn
  readonly fetchImpl?: typeof fetch
  readonly configFetchImpl?: typeof fetch
}

function collectValidContact(locale: Locale): { contact: QuizPayloadInput['contact'] } | null {
  const values = readContactValues()
  const errors = validateContactForm(values, true, locale)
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
      country: readSelectedCountry(),
    },
  }
}

function submitValidated(ctx: QuizContext, contact: QuizPayloadInput['contact']): void {
  ctx.state.submitting = true
  ctx.state.activeView = 'prep'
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
  const collected = collectValidContact(ctx.state.locale)
  if (!collected) {
    return
  }
  submitValidated(ctx, collected.contact)
}

function switchLocale(ctx: QuizContext, locale: Locale): void {
  ctx.state.locale = locale
  applyQuizLocale(locale)
  applyStaticQuizCopy(locale)
  if (ctx.state.activeView === 'question') {
    renderCurrent(ctx)
    return
  }
  if (ctx.state.activeView === 'form') {
    updateFinalProgress(locale)
    if (hasVisibleFieldErrors()) {
      const errors = validateContactForm(readContactValues(), true, locale)
      showFieldErrors(
        { nombre: errors.nombre, email: errors.email, telefono: errors.telefono },
        false
      )
    }
  }
}

function bindHandlers(ctx: QuizContext): void {
  byId('back-btn')?.addEventListener('click', () => handleBack(ctx))
  byId('exit-back')?.addEventListener('click', () => handleExitBack(ctx))
  byId('form-back')?.addEventListener('click', () => handleBack(ctx))
  byId('quiz-form')?.addEventListener('submit', (event) => handleSubmit(event, ctx))
  const buttons = document.querySelectorAll<HTMLButtonElement>('.lang-switch button[data-lang]')
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const lang = button.dataset.lang
      if (lang === 'es' || lang === 'en') {
        switchLocale(ctx, lang)
      }
    })
  }
}

export function initQuizPage(options: QuizPageOptions = {}): void {
  if (!byId('quiz-app')) {
    return
  }
  const locale = resolveQuizLocale()
  applyQuizLocale(locale)
  captureAttribution()
  bootPixel()
  mountConsentBanner(locale)
  fillPhonePrefixes()
  const ctx: QuizContext = {
    state: createQuizState(locale),
    navigate: options.navigate ?? browserNavigate,
    fetchImpl: options.fetchImpl,
    configFetchImpl: options.configFetchImpl,
  }
  applyStaticQuizCopy(locale)
  bindHandlers(ctx)
  bindAndHydrateCountry(ctx)
  renderCurrent(ctx)
}

if (typeof document !== 'undefined' && byId('quiz-app')) {
  initQuizPage()
}
