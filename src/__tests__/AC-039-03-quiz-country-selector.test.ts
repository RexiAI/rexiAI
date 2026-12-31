// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { RESULT_STORAGE_KEY } from '../funnel/config'
import { initQuizPage } from '../funnel/quizPage'
import { prepareQuizSubmission } from '../funnel/quizPageSubmit'
import { buildQuizPayload } from '../funnel/quizPayload'
import { readFunnelResult } from '../funnel/storage'

const QUIZ_HTML = readFileSync(resolve(process.cwd(), 'quiz.html'), 'utf8')

function mountQuizDom(): void {
  const match = QUIZ_HTML.match(/<body[^>]*>([\s\S]*)<\/body>/i)
  document.body.innerHTML = match ? match[1]! : QUIZ_HTML
}

function mockConfigFetch(response: { ok: boolean; body?: unknown } | Error): typeof fetch {
  return vi.fn((url: unknown) => {
    const target = String(url)
    if (target.includes('/api/config')) {
      if (response instanceof Error) {
        return Promise.reject(response)
      }
      return Promise.resolve({
        ok: response.ok,
        status: response.ok ? 200 : 500,
        json: async () => response.body ?? {},
      } as unknown as Response)
    }
    return Promise.resolve({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    } as unknown as Response)
  }) as unknown as typeof fetch
}

async function flushMicrotasks(): Promise<void> {
  await new Promise((r) => setTimeout(r, 0))
  await new Promise((r) => setTimeout(r, 0))
}

beforeEach(() => {
  localStorage.clear()
  document.documentElement.lang = 'es'
  mountQuizDom()
})

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('AC-039-03: Quiz contact form country selector & persistence', () => {
  it('AC-039-10 — Country selector renders with ES/EN labels and pre-selects detected country', async () => {
    const configFetchImpl = mockConfigFetch({ ok: true, body: { country: 'MX' } })
    initQuizPage({ configFetchImpl, navigate: vi.fn() })
    await flushMicrotasks()

    const form = document.getElementById('quiz-form')!
    const select = document.getElementById('quiz-country') as HTMLSelectElement
    const label = document.querySelector<HTMLLabelElement>('label[for="quiz-country"]')!
    const prefix = document.getElementById('quiz-phone-prefix') as HTMLSelectElement

    expect(form).not.toBeNull()
    expect(select).not.toBeNull()
    expect(form.contains(select)).toBe(true)
    expect(label.id).toBe('label-country')
    expect(select.value).toBe('MX')
    expect(prefix.value).toBe('+52')

    const esLabelText = label.textContent
    const esMxOption = select.querySelector('option[value="MX"]')!.textContent

    const enBtn = document.querySelector<HTMLButtonElement>('.lang-switch button[data-lang="en"]')!
    enBtn.click()

    expect(select.value).toBe('MX')
    expect(label.textContent).not.toBe(esLabelText)
    expect(select.querySelector('option[value="MX"]')!.textContent).not.toBe(esMxOption)
  })

  it('AC-039-11 — Unknown or failed geo detection defaults country selector to ES and +34', async () => {
    initQuizPage({
      configFetchImpl: mockConfigFetch({ ok: true, body: { country: 'ZZ' } }),
      navigate: vi.fn(),
    })
    await flushMicrotasks()

    const select = document.getElementById('quiz-country') as HTMLSelectElement
    const prefix = document.getElementById('quiz-phone-prefix') as HTMLSelectElement
    expect(select.value).toBe('ES')
    expect(prefix.value).toBe('+34')

    mountQuizDom()
    initQuizPage({ configFetchImpl: mockConfigFetch(new Error('timeout')), navigate: vi.fn() })
    await flushMicrotasks()

    expect((document.getElementById('quiz-country') as HTMLSelectElement).value).toBe('ES')
    expect((document.getElementById('quiz-phone-prefix') as HTMLSelectElement).value).toBe('+34')
  })

  it('AC-039-12 — Changing phone prefix syncs country until user manually overrides country', async () => {
    initQuizPage({
      configFetchImpl: mockConfigFetch({ ok: true, body: { country: 'ES' } }),
      navigate: vi.fn(),
    })
    await flushMicrotasks()

    const select = document.getElementById('quiz-country') as HTMLSelectElement
    const prefix = document.getElementById('quiz-phone-prefix') as HTMLSelectElement
    expect(select.value).toBe('ES')

    prefix.value = '+1'
    prefix.dispatchEvent(new Event('change'))
    expect(select.value).toBe('US')

    select.value = 'MX'
    select.dispatchEvent(new Event('change'))
    prefix.value = '+34'
    prefix.dispatchEvent(new Event('change'))
    expect(select.value).toBe('MX')
  })

  it('AC-039-13 — Confirmed country is persisted in FunnelStoredResult and submitted in quiz payload', () => {
    const answers = {
      entorno: 'm365',
      ia_confidencial: 'sin_controles',
      normativa_brechas: 'exigencia_normativa',
      empleados: '50_150',
      urgencia: 'cuanto-antes',
    }
    const contact = {
      nombre: 'Ana',
      empresa: 'Acme MX',
      email: 'ana@acme.mx',
      telefono: '+52 5512345678',
      country: 'MX',
    }

    const outcome = prepareQuizSubmission({
      answers,
      contact,
      eventSourceUrl: 'https://rexi-ai.com/quiz',
    })

    const stored = readFunnelResult()
    expect(stored?.country).toBe('MX')
    expect(outcome.result.country).toBe('MX')
    expect(outcome.payload.country).toBe('MX')

    const directPayload = buildQuizPayload({ answers, contact })
    expect(directPayload.country).toBe('MX')
  })

  it('AC-039-14 — Reading legacy FunnelStoredResult without country remains backwards-compatible', () => {
    const legacy = {
      name: 'Carlos',
      email: 'carlos@empresa.es',
      phone: '+34 600111222',
      company: 'Empresa ES',
      score: 75,
      encaja: true,
      conFecha: true,
      hasDisqualifier: false,
      redFlags: 0,
      orangeFlags: 0,
      fbp: '',
      fbc: '',
      fbclid: '',
      answers: {
        entorno: 'm365',
        ia_confidencial: 'sin_controles',
        normativa_brechas: 'exigencia_normativa',
        empleados: '50_150',
        urgencia: 'cuanto-antes',
      },
    }
    localStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(legacy))

    const parsed = readFunnelResult()
    expect(parsed).not.toBeNull()
    expect(parsed?.email).toBe('carlos@empresa.es')
    expect(parsed?.country).toBeUndefined()
  })
})
