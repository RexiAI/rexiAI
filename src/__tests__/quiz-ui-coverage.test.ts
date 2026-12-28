import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { saveCookieConsent } from '../domain/cookieConsent'
import type { QuizAnswers } from '../domain/quizScoring'
import { RESULT_STORAGE_KEY } from '../domain/quizStorage'
import { captureAttribution } from '../domain/quizTracking'
import { I18nProvider } from '../i18n/I18nContext'
import { Quiz } from '../pages/Quiz'
import {
  INITIAL_ANSWERS,
  INITIAL_CONTACT,
  persistAndDispatchQuiz,
  previewRequiresPhone,
} from '../pages/quizSubmission'

const ANSWERS: QuizAnswers = {
  entorno: 'm365',
  ia_confidencial: 'sin_controles',
  normativa_brechas: 'exigencia_normativa',
  horas_manuales: 'mas_10h',
  empleados: '50_150',
}

function renderQuizEn(onNavigate?: (path: string) => void) {
  localStorage.setItem('rexi-locale', 'en')
  return render(
    createElement(
      I18nProvider,
      null,
      createElement(Quiz, { webhookUrl: 'https://hook.example/quiz-submit', onNavigate })
    )
  )
}

function answerAllEn() {
  fireEvent.click(screen.getByRole('button', { name: /^Microsoft 365/i }))
  fireEvent.click(screen.getByRole('button', { name: /Data are pasted into public AI/i }))
  fireEvent.click(screen.getByRole('button', { name: /Regulatory or client requirement/i }))
  fireEvent.click(screen.getByRole('button', { name: /More than 10 hours per week/i }))
  fireEvent.click(screen.getByRole('button', { name: /Between 50 and 150 employees/i }))
}

function fillContactEn() {
  fireEvent.change(screen.getByLabelText('Name *'), { target: { value: 'Ana' } })
  fireEvent.change(screen.getByLabelText('Work email *'), { target: { value: 'ana@acme.es' } })
  fireEvent.change(screen.getByLabelText('Phone *'), { target: { value: '600123456' } })
  fireEvent.change(screen.getByLabelText('Who decides on security and automation? *'), {
    target: { value: 'yo' },
  })
}

describe('quiz submission and UI flow coverage', () => {
  beforeEach(() => {
    localStorage.clear()
    document.cookie = ''
    window.history.pushState({}, '', '/quiz')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }))
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
  })

  it('keeps initial state constants and phone preview behavior', () => {
    expect(INITIAL_ANSWERS).toEqual({
      entorno: '',
      ia_confidencial: '',
      normativa_brechas: '',
      horas_manuales: '',
      empleados: '',
    })
    expect(INITIAL_CONTACT).toEqual({
      nombre: '',
      empresa: '',
      email: '',
      phonePrefix: '+34',
      phoneNumber: '',
      rol: '',
    })
    expect(previewRequiresPhone(ANSWERS, '', '')).toBe(true)
    expect(
      previewRequiresPhone({ ...ANSWERS, empleados: 'menos_20' }, 'yo', '')
    ).toBe(false)
  })

  it('persists trimmed contact, consent cookies, attribution and the default webhook URL', async () => {
    saveCookieConsent('accepted')
    document.cookie = '_fbp=fb.1.1700000000.42'
    window.history.pushState({}, '', '/quiz?utm_source=meta&fbclid=click123')
    captureAttribution()
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)

    await persistAndDispatchQuiz({
      answers: ANSWERS,
      rol: 'yo',
      entornoOtro: '',
      contact: {
        nombre: '  Ana  ',
        empresa: '  Acme SL  ',
        email: '  ana@acme.es  ',
        phonePrefix: '+34',
        phoneNumber: '600123456',
        rol: 'yo',
      },
      webhookUrl: undefined,
    })

    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(fetchMock.mock.calls[0][0]).toBe('/api/quiz-submit')
    expect(body.nombre).toBe('Ana')
    expect(body.empresa).toBe('Acme SL')
    expect(body.email).toBe('ana@acme.es')
    expect(body.fbp).toBe('fb.1.1700000000.42')
    expect(body.fbc).toContain('click123')
    expect(body.utm_source).toBe('meta')
    expect(body.event_source_url).toBe(window.location.href)
    expect(body.locale).toBe('es')
    const stored = JSON.parse(localStorage.getItem(RESULT_STORAGE_KEY) ?? '{}')
    expect(stored.contact).toEqual({
      nombre: 'Ana',
      empresa: 'Acme SL',
      email: 'ana@acme.es',
      telefono: '+34 600123456',
    })

    vi.stubEnv('VITE_QUIZ_WEBHOOK_URL', ' https://env.example/quiz ')
    const fetchEnv = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchEnv)
    await persistAndDispatchQuiz({
      answers: ANSWERS,
      rol: 'yo',
      entornoOtro: '',
      contact: {
        nombre: 'Ana',
        empresa: '',
        email: 'ana@acme.es',
        phonePrefix: '+34',
        phoneNumber: '600123456',
        rol: 'yo',
      },
      locale: 'en',
    })
    expect(fetchEnv.mock.calls[0][0]).toBe('https://env.example/quiz')
    expect(JSON.parse(fetchEnv.mock.calls[0][1].body).locale).toBe('en')

    const fetchEmpty = vi.fn()
    vi.stubGlobal('fetch', fetchEmpty)
    await persistAndDispatchQuiz({
      answers: ANSWERS,
      rol: 'yo',
      entornoOtro: '',
      contact: {
        nombre: 'Ana',
        empresa: '',
        email: 'ana@acme.es',
        phonePrefix: '+34',
        phoneNumber: '600123456',
        rol: 'yo',
      },
      webhookUrl: '',
    })
    expect(fetchEmpty).not.toHaveBeenCalled()
  })

  it('without marketing consent sends empty Meta cookies', async () => {
    saveCookieConsent('rejected')
    document.cookie = '_fbp=fb.1.1700000000.42'
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)
    await persistAndDispatchQuiz({
      answers: ANSWERS,
      rol: 'yo',
      entornoOtro: '',
      contact: {
        nombre: 'Ana',
        empresa: '',
        email: 'ana@acme.es',
        phonePrefix: '+34',
        phoneNumber: '600123456',
        rol: 'yo',
      },
      webhookUrl: 'https://hook.example/quiz',
    })
    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(body.fbp).toBe('')
    expect(body.fbc).toBe('')
  })

  it('covers quiz flow initial state, custom environment, back, validation reset and submitting state', async () => {
    const { unmount } = renderQuizEn()
    expect(screen.queryAllByRole('alert')).toHaveLength(0)
    expect(document.title).toBe('DLP & Automation Diagnostic · RexiAI')

    fireEvent.click(screen.getByRole('button', { name: /Other environment/i }))
    expect(document.getElementById('entorno-otro-input')).toHaveValue('')
    expect(screen.getByText('YOUR DIAGNOSTIC · Question 1 of 5')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /^Microsoft 365/i }))
    expect(screen.getByText('YOUR DIAGNOSTIC · Question 2 of 5')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Data are pasted into public AI/i }))
    expect(screen.getByText('YOUR DIAGNOSTIC · Question 3 of 5')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '← Previous question' }))
    expect(screen.getByText('YOUR DIAGNOSTIC · Question 2 of 5')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '← Previous question' }))
    expect(screen.getByText('YOUR DIAGNOSTIC · Question 1 of 5')).toBeInTheDocument()

    unmount()
    expect(document.title).toBe('RexiAI')
  })

  it('clears validation on contact change, prevents default submit and handles submitting state', async () => {
    const onNavigate = vi.fn()
    const { container } = renderQuizEn(onNavigate)
    answerAllEn()
    const form = container.querySelector('form')!
    const submitEvent = new Event('submit', { bubbles: true, cancelable: true })
    form.dispatchEvent(submitEvent)
    expect(submitEvent.defaultPrevented).toBe(true)
    await waitFor(() => expect(screen.getAllByRole('alert').length).toBeGreaterThan(0))
    expect(screen.getByLabelText('Name *')).toHaveAttribute('aria-invalid', 'true')

    fireEvent.change(screen.getByLabelText('Name *'), { target: { value: 'Ana' } })
    expect(screen.getByLabelText('Name *')).not.toHaveAttribute('aria-invalid')
    fillContactEn()

    let resolveFetch: (value: unknown) => void = () => {}
    const pendingFetch = new Promise((resolve) => {
      resolveFetch = resolve
    })
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(pendingFetch))
    fireEvent.click(screen.getByRole('button', { name: 'See my report →' }))
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Calculating report...' })).toBeDisabled()
    )

    resolveFetch({ ok: true })
    await waitFor(() => expect(onNavigate).toHaveBeenCalledWith('/result'))
    expect(screen.getByRole('button', { name: 'See my report →' })).toBeEnabled()
  })
})
