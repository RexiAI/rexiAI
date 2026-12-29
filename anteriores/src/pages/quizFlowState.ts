import { useEffect, useState } from 'react'

import type { QuizAnswers } from '../domain/quizScoring'
import { captureAttribution } from '../domain/quizTracking'
import type { ContactFormValues } from '../domain/quizValidation'

import { INITIAL_ANSWERS, INITIAL_CONTACT } from './quizSubmission'

export function useQuizDocumentEffects(title: string) {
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

export function useQuizStepState() {
  const [stepIndex, setStepIndex] = useState(0)
  const [answers, setAnswers] = useState<QuizAnswers>(INITIAL_ANSWERS)
  const [entornoOtro, setEntornoOtro] = useState('')
  return { stepIndex, setStepIndex, answers, setAnswers, entornoOtro, setEntornoOtro }
}

export function useQuizState() {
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
