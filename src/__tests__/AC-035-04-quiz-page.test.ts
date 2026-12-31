import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { saveCookieConsent } from '../domain/cookieConsent'
import { readAttribution } from '../domain/quizTracking'
import { initQuizPage } from '../funnel/quizPage'
import { buildQuizPayload } from '../funnel/quizPayload'
import { QUIZ_QUESTIONS, type FunnelAnswers } from '../funnel/quizQuestions'

import {
  bodyText,
  clickById,
  fbqEvents,
  flushPromises,
  hiddenById,
  loadHtmlBody,
  resetFunnelGlobals,
  setWindowLocation,
  textById,
} from './funnelTestKit'

const ANSWERS: FunnelAnswers = {
  entorno: 'm365',
  ia_confidencial: 'sin_controles',
  normativa_brechas: 'exigencia_normativa',
  empleados: '50_150',
  urgencia: '3-meses',
}

const OPTION_LABELS = [
  'Microsoft 365 (Teams',
  'El equipo usa IA pública',
  'Presión normativa o de clientes',
  'Entre 50 y 150 personas',
  'En los próximos 2–3 meses',
]

interface PageHarness {
  readonly navigate: ReturnType<typeof vi.fn>
  readonly fetchMock: ReturnType<typeof vi.fn>
  readonly fbq: ReturnType<typeof vi.fn>
}

function optionButton(label: string): HTMLButtonElement | undefined {
  return Array.from(document.querySelectorAll<HTMLButtonElement>('.quiz-option')).find((button) =>
    (button.textContent ?? '').includes(label)
  )
}

function setupPage(local = false): PageHarness {
  if (local) {
    setWindowLocation('http://localhost:5173/quiz')
  } else {
    setWindowLocation('https://www.rexi-ai.com/quiz')
  }
  loadHtmlBody('quiz.html')
  const navigate = vi.fn()
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 202 })
  const fbq = vi.fn()
  ;(window as unknown as { fbq?: unknown }).fbq = fbq
  initQuizPage({ navigate, fetchImpl: fetchMock as unknown as typeof fetch })
  return { navigate, fetchMock, fbq }
}

function answerCurrent(label: string): void {
  optionButton(label)?.click()
  vi.advanceTimersByTime(300)
}

function answerAll(): void {
  for (const label of OPTION_LABELS) {
    answerCurrent(label)
  }
}

function setValue(id: string, value: string): void {
  const element = document.querySelector<HTMLInputElement | HTMLSelectElement>(`#${id}`)
  if (element) {
    element.value = value
  }
}

function fillValidForm(): void {
  setValue('quiz-nombre', 'Marta Ruiz')
  setValue('quiz-email', 'marta@norte.es')
  setValue('quiz-phone-prefix', '+34')
  setValue('quiz-telefono', '600123456')
  setValue('quiz-empresa', 'Norte SA')
}

function submitForm(): void {
  document
    .getElementById('quiz-form')
    ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
}

function eventNames(fbq: ReturnType<typeof vi.fn>): string[] {
  return fbqEvents(fbq)
    .map((call) => call[1])
    .filter((name): name is string => typeof name === 'string' && name !== 'PageView')
}

function h1Text(): string {
  const element = document.querySelector('h1')
  const raw = element?.textContent ?? ''
  return raw.replace(/\s+/g, ' ').trim()
}

describe('AC-035 Task 4 — página quiz.html', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-28T10:00:00Z'))
    resetFunnelGlobals()
    saveCookieConsent('accepted')
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    resetFunnelGlobals()
  })

  it('AC-035-17 — título, cabecera y una pregunta por pantalla', () => {
    setupPage()
    const h1 = h1Text()
    expect(h1.startsWith('Descubre')).toBe(true)
    expect(h1).toContain('Descubre qué exposición tienen tus datos')
    expect(h1).toContain('en Microsoft 365 o Google Workspace')
    const text = bodyText()
    expect(text).toContain('TU DIAGNÓSTICO')
    expect(text).toContain('te mostramos tu índice de exposición y los siguientes pasos')
    expect(textById('progress-text')).toContain('1 de 5')
    expect(textById('question-title')).toBe(QUIZ_QUESTIONS[0].title)
    expect(document.querySelectorAll('.quiz-option').length).toBe(4)
    expect(hiddenById('back-btn')).toBe(true)
    expect(hiddenById('question-card')).toBe(false)

    const firstOption = document.querySelector<HTMLButtonElement>('.quiz-option')
    firstOption?.click()
    firstOption?.click()
    expect(textById('question-title')).toBe(QUIZ_QUESTIONS[1].title)
    expect(textById('progress-text')).toContain('2 de 5')
    expect(hiddenById('back-btn')).toBe(false)
  })

  it('AC-035-18 — filtro B2B: la salida no deja datos', () => {
    const { fetchMock, fbq } = setupPage()
    optionButton('Otro entorno o servidores propios')?.click()
    expect(hiddenById('exit-screen')).toBe(false)
    expect(hiddenById('form-screen')).toBe(true)
    expect(hiddenById('question-card')).toBe(true)
    expect(hiddenById('progress')).toBe(true)
    expect(localStorage.getItem('diag_result')).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
    expect(fbqEvents(fbq).filter((call) => call[1] === 'QuizDescartado')).toHaveLength(1)

    clickById('exit-back')
    expect(hiddenById('question-card')).toBe(false)
    expect(textById('question-title')).toBe(QUIZ_QUESTIONS[0].title)
    const selected = Array.from(document.querySelectorAll('.quiz-option')).some(
      (button) => button.getAttribute('aria-pressed') === 'true'
    )
    expect(selected).toBe(false)
    expect(fbqEvents(fbq).filter((call) => call[1] === 'QuizDescartado')).toHaveLength(1)
  })

  it('AC-035-19 — formulario de una pantalla con tres campos obligatorios', async () => {
    const { fetchMock, fbq } = setupPage()
    answerAll()
    expect(hiddenById('form-screen')).toBe(false)
    expect(hiddenById('question-card')).toBe(true)
    const text = bodyText()
    expect(text).toContain('Nombre')
    expect(text).toContain('Email')
    expect(text).toContain('WhatsApp')
    expect(text).toContain('Empresa')
    expect(document.querySelector('select[name="rol"]')).toBeNull()
    expect(document.getElementById('quiz-rol')).toBeNull()
    expect(eventNames(fbq)).toContain('QuizFormularioVisto')

    submitForm()
    expect(textById('error-nombre')).not.toBe('')
    expect(textById('error-email')).not.toBe('')
    expect(textById('error-telefono')).not.toBe('')
    expect(fetchMock).not.toHaveBeenCalled()
    expect(localStorage.getItem('diag_result')).toBeNull()

    setValue('quiz-nombre', 'Marta Ruiz')
    setValue('quiz-email', 'no-email')
    setValue('quiz-telefono', '12345')
    submitForm()
    expect(textById('error-email')).not.toBe('')
    expect(textById('error-telefono')).not.toBe('')
    expect(fetchMock).not.toHaveBeenCalled()

    setValue('quiz-email', 'marta@norte.es')
    setValue('quiz-telefono', '600123456')
    setValue('quiz-phone-prefix', '+34')
    submitForm()
    await flushPromises()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string) as Record<string, unknown>
    expect(body.telefono).toBe('+34 600123456')
  })

  it('AC-035-20 — envío único al webhook actual con Idempotency-Key', async () => {
    const { fetchMock } = setupPage()
    answerAll()
    fillValidForm()
    submitForm()
    submitForm()
    await flushPromises()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as [
      string,
      { headers: Record<string, string>; body: string },
    ]
    expect(url).toBe('/api/quiz-submit')
    expect(init.headers['Content-Type']).toBe('application/json')
    expect(init.headers['Idempotency-Key']).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    )
    const body = JSON.parse(init.body) as Record<string, unknown>
    const expected = buildQuizPayload({
      answers: ANSWERS,
      contact: {
        nombre: 'Marta Ruiz',
        empresa: 'Norte SA',
        email: 'marta@norte.es',
        telefono: '+34 600123456',
        country: 'ES',
      },
      attribution: readAttribution(),
      metaCookies: { fbp: '', fbc: '' },
      eventSourceUrl: window.location.href,
    })
    expect(body).toEqual(expected)
    const stored = JSON.parse(localStorage.getItem('diag_result') ?? '{}') as Record<
      string,
      unknown
    >
    expect(stored.name).toBe('Marta Ruiz')
    expect(stored.email).toBe('marta@norte.es')
    expect(stored.phone).toBe('+34 600123456')
    expect(stored.company).toBe('Norte SA')
    expect(stored.score).toBe(98)
    expect(stored.encaja).toBe(true)
    expect(stored.conFecha).toBe(true)
    expect(stored.redFlags).toBe(0)
    expect(stored.orangeFlags).toBe(0)
    expect(stored.disqualifyReason).toBe('')
    expect(typeof stored.fbp).toBe('string')
    expect(typeof stored.fbc).toBe('string')
    expect(typeof stored.fbclid).toBe('string')
    expect(stored.answers).toEqual(ANSWERS)
  })

  it('AC-035-21 — un webhook caído no bloquea la agenda', async () => {
    const { navigate, fetchMock } = setupPage()
    fetchMock.mockRejectedValue(new Error('offline'))
    answerAll()
    fillValidForm()
    submitForm()
    await vi.advanceTimersByTimeAsync(4500)
    await flushPromises()
    expect(navigate).toHaveBeenCalledWith('/resultado')
    expect(document.body.textContent).not.toContain('offline')
  })

  it('AC-035-22 — «Preparando tu informe» dura 4,5 segundos', () => {
    const { navigate } = setupPage()
    answerAll()
    fillValidForm()
    submitForm()
    expect(document.getElementById('prep-screen')?.hidden).toBe(false)
    expect(document.getElementById('prep-title')?.textContent).toBe('Preparando tu informe')
    expect(document.querySelectorAll('#pasos li')).toHaveLength(3)
    vi.advanceTimersByTime(4499)
    expect(navigate).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(navigate).toHaveBeenCalledWith('/resultado')
  })

  it('AC-035-23 — eventos del quiz', async () => {
    const { fbq } = setupPage()
    answerAll()
    fillValidForm()
    submitForm()
    await flushPromises()
    const names = eventNames(fbq)
    expect(names).toEqual([
      'InitiateCheckout',
      'QuizPregunta1',
      'QuizPregunta2',
      'QuizPregunta3',
      'QuizPregunta4',
      'QuizPregunta5',
      'QuizFormularioVisto',
      'QuizFormularioEnviado',
    ])
    for (const name of new Set(names)) {
      expect(names.filter((item) => item === name)).toHaveLength(1)
    }
  })

  it('AC-035-24 — en localhost no sale nada a la red', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined)
    const { fetchMock } = setupPage(true)
    answerAll()
    fillValidForm()
    submitForm()
    await flushPromises()
    expect(fetchMock).not.toHaveBeenCalled()
    expect(document.querySelector('script[src*="connect.facebook.net"]')).toBeNull()
    const payload = (window as unknown as { __payload?: Record<string, unknown> }).__payload
    const expected = buildQuizPayload({
      answers: ANSWERS,
      contact: {
        nombre: 'Marta Ruiz',
        empresa: 'Norte SA',
        email: 'marta@norte.es',
        telefono: '+34 600123456',
        country: 'ES',
      },
      attribution: readAttribution(),
      metaCookies: { fbp: '', fbc: '' },
      eventSourceUrl: window.location.href,
    })
    expect(payload).toEqual(expected)
    expect(consoleSpy).toHaveBeenCalledWith(JSON.stringify(payload))
  })
})
