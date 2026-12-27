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
  const [errors, setErrors] = useState<ContactFormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  return { ...step, contact, setContact, errors, setErrors, submitting, setSubmitting }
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
    state.setErrors(validation)
    return
  }
  state.setSubmitting(true)
  await persistAndDispatchQuiz({
    answers: state.answers,
    rol: state.contact.rol,
    entornoOtro: state.entornoOtro,
    contact: state.contact,
    webhookUrl,
  })
  state.setSubmitting(false)
  ;(onNavigate ?? navigateTo)('/result')
}

export function useQuizFlow({ webhookUrl, onNavigate }: QuizFlowOptions) {
  const { locale } = useI18n()
  useQuizDocumentEffects(QUIZ_COPY[locale].documentTitle)
  const state = useQuizState()
  const trackedRef = useRef(false)
  const requiresPhone = previewRequiresPhone(state.answers, state.contact.rol, state.entornoOtro)

  function handleSelectOption(option: QuizOption) {
    const question = QUIZ_QUESTIONS[state.stepIndex]
    if (!trackedRef.current) {
      trackedRef.current = true
      if (hasMarketingConsent()) trackInitiateCheckout(getWindowFbq())
    }
    state.setAnswers((prev) => ({ ...prev, [question.id]: option.value }))
    if (question.id !== 'entorno' || option.value !== 'otro') state.setStepIndex((p) => p + 1)
  }

  return {
    ...state,
    locale,
    isContactStep: state.stepIndex >= QUIZ_QUESTIONS.length,
    requiresPhone,
    handleSelectOption,
    handleContinueCustomEnv: () => state.setStepIndex((p) => p + 1),
    handleBack: () => state.setStepIndex((p) => Math.max(0, p - 1)),
    handleContactChange: (patch: Partial<ContactFormValues>) => {
      state.setContact((prev) => ({ ...prev, ...patch }))
      state.setErrors({})
    },
    handleSubmit: async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      await submitQuizStep({ state, requiresPhone, locale, webhookUrl, onNavigate })
    },
  }
}
