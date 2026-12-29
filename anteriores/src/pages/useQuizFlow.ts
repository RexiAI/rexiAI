import { useRef, type FormEvent } from 'react'

import { hasMarketingConsent } from '../domain/cookieConsent'
import { QUIZ_QUESTIONS, type QuizOption, type RolValue } from '../domain/quizQuestions'
import { getWindowFbq, trackInitiateCheckout } from '../domain/quizTracking'
import {
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from '../domain/quizValidation'
import { useI18n } from '../i18n/I18nContext'
import { QUIZ_COPY } from '../i18n/quizCopy'

import { useQuizDocumentEffects, useQuizState } from './quizFlowState'
import { persistAndDispatchQuiz, previewRequiresPhone } from './quizSubmission'
import { navigateTo } from './routing'
import { usePendingIdempotencyKey } from './usePendingIdempotencyKey'

export interface QuizFlowOptions {
  webhookUrl?: string
  onNavigate?: (path: string) => void
}

interface SubmitQuizContext {
  state: ReturnType<typeof useQuizState>
  requiresPhone: boolean
  locale: 'es' | 'en'
  webhookUrl?: string
  onNavigate?: (path: string) => void
  keys: ReturnType<typeof usePendingIdempotencyKey>
}

function validatedContact(ctx: SubmitQuizContext): ContactFormValues | null {
  const { state, requiresPhone, locale } = ctx
  const validation = validateContactForm(state.contact, requiresPhone, locale)
  if (Object.keys(validation).length > 0 || !state.contact.rol) {
    state.setShowValidation(true)
    return null
  }
  return state.contact
}

async function submitQuizStep(ctx: SubmitQuizContext) {
  const contact = validatedContact(ctx)
  if (!contact) return
  const { state, webhookUrl, locale, onNavigate } = ctx
  state.setSubmitting(true)
  const ok = await persistAndDispatchQuiz({
    answers: state.answers,
    rol: contact.rol as RolValue,
    entornoOtro: state.entornoOtro,
    contact,
    webhookUrl,
    locale,
    idempotencyKey: ctx.keys.keyForAttempt(),
  })
  ctx.keys.settle(ok)
  state.setSubmitting(false)
  ;(onNavigate ?? navigateTo)('/result')
}

function selectQuizOption(
  state: ReturnType<typeof useQuizState>,
  trackedRef: { current: boolean },
  option: QuizOption
) {
  const question = QUIZ_QUESTIONS[state.stepIndex]
  if (!trackedRef.current) {
    trackedRef.current = true
    if (hasMarketingConsent()) trackInitiateCheckout(getWindowFbq())
  }
  state.setAnswers((prev) => ({ ...prev, [question.id]: option.value }))
  if (question.id !== 'entorno' || option.value !== 'otro') state.setStepIndex((p) => p + 1)
}

function deriveQuizMeta(state: ReturnType<typeof useQuizState>, locale: 'es' | 'en') {
  const requiresPhone = previewRequiresPhone(state.answers, state.contact.rol, state.entornoOtro)
  const errors: ContactFormErrors = state.showValidation
    ? validateContactForm(state.contact, requiresPhone, locale)
    : {}
  return {
    locale,
    requiresPhone,
    errors,
    isContactStep: state.stepIndex >= QUIZ_QUESTIONS.length,
  }
}

function submitQuizEvent(event: FormEvent<HTMLFormElement>, ctx: SubmitQuizContext) {
  event.preventDefault()
  return submitQuizStep(ctx)
}

function updateQuizContact(
  state: ReturnType<typeof useQuizState>,
  patch: Partial<ContactFormValues>
) {
  state.setContact((prev) => ({ ...prev, ...patch }))
  state.setShowValidation(false)
}

export function useQuizFlow({ webhookUrl, onNavigate }: QuizFlowOptions) {
  const { locale } = useI18n()
  useQuizDocumentEffects(QUIZ_COPY[locale].documentTitle)
  const state = useQuizState()
  const keys = usePendingIdempotencyKey()
  const trackedRef = useRef(false)
  const meta = deriveQuizMeta(state, locale)
  const ctx = { state, requiresPhone: meta.requiresPhone, locale, webhookUrl, onNavigate, keys }
  return {
    ...state,
    ...meta,
    handleSelectOption: (option: QuizOption) => selectQuizOption(state, trackedRef, option),
    handleContinueCustomEnv: () => state.setStepIndex((p) => p + 1),
    handleBack: () => state.setStepIndex((p) => Math.max(0, p - 1)),
    handleContactChange: (patch: Partial<ContactFormValues>) => updateQuizContact(state, patch),
    handleSubmit: (event: FormEvent<HTMLFormElement>) => submitQuizEvent(event, ctx),
  }
}
