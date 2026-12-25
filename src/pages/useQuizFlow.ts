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

function useQuizDocumentEffects() {
  useEffect(() => {
    document.title = 'Diagnóstico DLP y Automatización · RexiAI'
    captureAttribution()
    return () => {
      document.title = 'RexiAI'
    }
  }, [])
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

export function useQuizFlow({ webhookUrl, onNavigate }: QuizFlowOptions) {
  useQuizDocumentEffects()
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validation = validateContactForm(state.contact, requiresPhone)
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
    ;(onNavigate ?? navigateTo)('/resultado')
  }

  return {
    ...state,
    isContactStep: state.stepIndex >= QUIZ_QUESTIONS.length,
    requiresPhone,
    handleSelectOption,
    handleContinueCustomEnv: () => state.setStepIndex((p) => p + 1),
    handleBack: () => state.setStepIndex((p) => Math.max(0, p - 1)),
    handleContactChange: (patch: Partial<ContactFormValues>) => {
      state.setContact((prev) => ({ ...prev, ...patch }))
      state.setErrors({})
    },
    handleSubmit,
  }
}
