import { useEffect, useRef, useState, type FormEvent } from 'react'

import { hasMarketingConsent } from '../domain/cookieConsent'
import { QUIZ_QUESTIONS, type QuizOption } from '../domain/quizQuestions'
import type { QuizAnswers } from '../domain/quizScoring'
import { captureAttribution, getWindowFbq, trackInitiateCheckout } from '../domain/quizTracking'
import {
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from '../domain/quizValidation'
import { useI18n } from '../i18n/I18nContext'
import { QUIZ_COPY } from '../i18n/quizCopy'

import {
  INITIAL_ANSWERS,
  INITIAL_CONTACT,
  persistAndDispatchQuiz,
  previewRequiresPhone,
} from './quizSubmission'
import { navigateTo } from './routing'

export interface QuizFlowOptions {
  webhookUrl?: string
  onNavigate?: (path: string) => void
}

function useQuizDocumentEffects(title: string) {
  useEffect(() => {
    captureAttribution()
    return () => {
      document.title = 'RexiAI'
    }
  }, [])
  useEffect(() => {
    document.title = title
  }, [title])
}

function useQuizStepState() {
  const [stepIndex, setStepIndex] = useState(0)
  const [answers, setAnswers] = useState<QuizAnswers>(INITIAL_ANSWERS)
  const [entornoOtro, setEntornoOtro] = useState('')
  return { stepIndex, setStepIndex, answers, setAnswers, entornoOtro, setEntornoOtro }
}

function useQuizState() {
  const step = useQuizStepState()
  const [contact, setContact] = useState<ContactFormValues>(INITIAL_CONTACT)
  const [showValidation, setShowValidation] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  return {
    ...step,
    contact,
    setContact,
    showValidation,
    setShowValidation,
    submitting,
    setSubmitting,
  }
}

interface SubmitQuizContext {
  state: ReturnType<typeof useQuizState>
  requiresPhone: boolean
  locale: 'es' | 'en'
  webhookUrl?: string
  onNavigate?: (path: string) => void
}

async function submitQuizStep(ctx: SubmitQuizContext) {
  const { state, requiresPhone, locale, webhookUrl, onNavigate } = ctx
  const validation = validateContactForm(state.contact, requiresPhone, locale)
  if (Object.keys(validation).length > 0 || !state.contact.rol) {
    state.setShowValidation(true)
    return
  }
  state.setSubmitting(true)
  await persistAndDispatchQuiz({
    answers: state.answers,
    rol: state.contact.rol,
    entornoOtro: state.entornoOtro,
    contact: state.contact,
    webhookUrl,
    locale,
  })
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
  const trackedRef = useRef(false)
  const meta = deriveQuizMeta(state, locale)
  const ctx = { state, requiresPhone: meta.requiresPhone, locale, webhookUrl, onNavigate }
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
