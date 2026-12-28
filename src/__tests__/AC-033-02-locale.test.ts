import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { parseQuizSubmit } from '../../api/_lib/quiz/parseQuizSubmit'
import type { QuizAnswers } from '../domain/quizScoring'
import { I18nProvider } from '../i18n/I18nContext'
import { Quiz } from '../pages/Quiz'
import { persistAndDispatchQuiz } from '../pages/quizSubmission'

const VALID_BODY = {
  nombre: 'Ana',
  empresa: 'Acme SL',
  email: 'ana@acme.es',
  telefono: '+34 600 123 456',
  rol: 'yo',
  score: 95,
  encaja: true,
  nivel: 'critico',
  horas_anuales: 576,
  dias_laborables_anuales: 72,
  coste_oportunidad: 28800,
  answers: { entorno: 'm365', empleados: '50_150' },
}

const FIT_ANSWERS: QuizAnswers = {
  entorno: 'm365',
  ia_confidencial: 'sin_controles',
  normativa_brechas: 'exigencia_normativa',
  horas_manuales: 'mas_10h',
  empleados: '50_150',
}

const CONTACT = {
  nombre: 'Ana',
  empresa: 'Acme SL',
  email: 'ana@acme.es',
  phonePrefix: '+34',
  phoneNumber: '600123456',
  rol: 'yo' as const,
}

async function submittedPayload(locale: 'es' | 'en') {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true })
  vi.stubGlobal('fetch', fetchMock)
  localStorage.clear()
  await persistAndDispatchQuiz({
    answers: FIT_ANSWERS,
    rol: 'yo',
    entornoOtro: '',
    contact: CONTACT,
    webhookUrl: 'https://hook.example/quiz-submit',
    locale,
  })
  expect(fetchMock).toHaveBeenCalledTimes(1)
  return JSON.parse(fetchMock.mock.calls[0][1].body)
}

describe('AC-033 Task 2 — Locale in the quiz payload', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('AC-033-07: frontend payload includes the active locale', async () => {
    const enPayload = await submittedPayload('en')
    expect(enPayload.locale).toBe('en')

    const esPayload = await submittedPayload('es')
    expect(esPayload.locale).toBe('es')
  })

  it('threads the active i18n locale from /quiz through persistAndDispatchQuiz', async () => {
    localStorage.setItem('rexi-locale', 'en')
    window.history.pushState({}, '', '/quiz')
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)
    const onNavigate = vi.fn()
    render(
      createElement(
        I18nProvider,
        null,
        createElement(Quiz, { webhookUrl: 'https://hook.example/quiz-submit', onNavigate })
      )
    )

    const optionLabels = [
      /^Microsoft 365/i,
      /Data are pasted into public AI/i,
      /Regulatory or client requirement/i,
      /More than 10 hours per week/i,
      /Between 50 and 150 employees/i,
    ]
    for (const label of optionLabels) {
      fireEvent.click(screen.getByRole('button', { name: label }))
    }
    fireEvent.change(screen.getByLabelText('Name *'), { target: { value: 'Ana' } })
    fireEvent.change(screen.getByLabelText('Work email *'), { target: { value: 'ana@acme.es' } })
    fireEvent.change(screen.getByLabelText('Phone *'), { target: { value: '600123456' } })
    fireEvent.change(screen.getByLabelText('Who decides on security and automation? *'), {
      target: { value: 'yo' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'See my report →' }))

    await waitFor(() => expect(onNavigate).toHaveBeenCalledWith('/result'))
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).locale).toBe('en')
  })

  it('AC-033-08: server parser accepts valid locale values', () => {
    const enLead = parseQuizSubmit({ ...VALID_BODY, locale: 'en' })
    expect(enLead?.locale).toBe('en')

    const esLead = parseQuizSubmit({ ...VALID_BODY, locale: 'es' })
    expect(esLead?.locale).toBe('es')
  })

  it('AC-033-09: legacy payload without locale defaults to Spanish', () => {
    const legacyLead = parseQuizSubmit(VALID_BODY)
    expect(legacyLead).not.toBeNull()
    expect(legacyLead?.locale).toBe('es')

    const invalidLead = parseQuizSubmit({ ...VALID_BODY, locale: 'fr' })
    expect(invalidLead).not.toBeNull()
    expect(invalidLead?.locale).toBe('es')
  })

  it('keeps rejecting invalid inputs (missing name, bad email, score out of range)', () => {
    expect(parseQuizSubmit({ ...VALID_BODY, nombre: '' })).toBeNull()
    expect(parseQuizSubmit({ ...VALID_BODY, email: 'bad' })).toBeNull()
    expect(parseQuizSubmit({ ...VALID_BODY, score: 101 })).toBeNull()
    expect(parseQuizSubmit({ ...VALID_BODY, score: -1 })).toBeNull()
  })
})
