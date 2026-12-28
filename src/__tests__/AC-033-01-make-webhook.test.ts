import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  buildMakePayload,
  readMakeWebhookUrl,
  sendQuizLeadToMake,
} from '../../api/_lib/quiz/makeWebhook'
import { parseQuizSubmit, type QuizSubmitPayload } from '../../api/_lib/quiz/parseQuizSubmit'

const BASE_BODY = {
  nombre: 'Ana',
  empresa: '',
  email: 'ana@acme.es',
  telefono: '',
  rol: 'yo',
  score: 0,
  encaja: false,
  nivel: '',
  horas_anuales: 0,
  dias_laborables_anuales: 0,
  coste_oportunidad: 0,
  disqualify_reason: '',
  entorno_otro: '',
  answers: {},
  tags: [],
  utm_source: '',
  utm_medium: '',
  utm_campaign: '',
  fbclid: '',
  fbp: '',
  fbc: '',
  event_source_url: '',
}

const EXPECTED_KEYS = [
  'schema_version',
  'event_type',
  'brand',
  'event_id',
  'nombre',
  'empresa',
  'email',
  'telefono',
  'rol',
  'answers',
  'score',
  'nivel',
  'encaja',
  'horas_anuales',
  'dias_laborables_anuales',
  'coste_oportunidad',
  'disqualify_reason',
  'entorno_otro',
  'tags',
  'locale',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'fbclid',
  'fbp',
  'fbc',
  'event_source_url',
]

function makeLead(overrides: Record<string, unknown> = {}): QuizSubmitPayload {
  const lead = parseQuizSubmit({ ...BASE_BODY, ...overrides })
  if (!lead) {
    throw new Error('fixture lead is invalid')
  }
  return lead
}

describe('AC-033 Task 1 — Make webhook client and payload contract', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('AC-033-01: Make payload carries every required CRM field with safe defaults', () => {
    const lead = makeLead()
    const payload = buildMakePayload(lead)

    expect(Object.keys(payload).sort()).toEqual([...EXPECTED_KEYS].sort())
    for (const key of EXPECTED_KEYS) {
      const value = payload[key]
      expect(value).not.toBeUndefined()
      expect(value).not.toBeNull()
      const kind = Array.isArray(value) ? 'object' : typeof value
      expect(['string', 'number', 'boolean', 'object']).toContain(kind)
    }
    expect(payload).toMatchObject({
      schema_version: 1,
      event_type: 'quiz.completed',
      brand: 'rexiai',
      nombre: 'Ana',
      empresa: '',
      email: 'ana@acme.es',
      telefono: '',
      score: 0,
      encaja: false,
      answers: {},
      tags: [],
      locale: 'es',
    })
    expect(JSON.stringify(payload)).not.toContain('null')
    expect(JSON.stringify(payload)).not.toContain('undefined')
  })

  it('AC-033-02: Make payload preserves raw email/phone and attribution for Make-side hashing', () => {
    const lead = makeLead({
      empresa: 'Acme SL',
      telefono: '+34 600 123 456',
      rol: 'yo',
      score: 95,
      encaja: true,
      nivel: 'critico',
      horas_anuales: 576,
      dias_laborables_anuales: 72,
      coste_oportunidad: 28800,
      entorno_otro: 'Azure',
      utm_source: 'meta',
      utm_medium: 'cpc',
      utm_campaign: 'dlp_q1',
      fbclid: 'fb.1.click',
      fbp: 'fb.1.1700000000.42',
      fbc: 'fb.1.1700000000.click123',
      event_source_url: 'https://www.rexi-ai.com/quiz',
      locale: 'en',
    })
    const payload = buildMakePayload(lead)

    expect(payload.email).toBe('ana@acme.es')
    expect(payload.telefono).toBe('+34 600 123 456')
    expect(payload).toMatchObject({
      nombre: 'Ana',
      empresa: 'Acme SL',
      rol: 'yo',
      score: 95,
      encaja: true,
      nivel: 'critico',
      horas_anuales: 576,
      dias_laborables_anuales: 72,
      coste_oportunidad: 28800,
      entorno_otro: 'Azure',
      utm_source: 'meta',
      utm_medium: 'cpc',
      utm_campaign: 'dlp_q1',
      fbclid: 'fb.1.click',
      fbp: 'fb.1.1700000000.42',
      fbc: 'fb.1.1700000000.click123',
      event_source_url: 'https://www.rexi-ai.com/quiz',
      locale: 'en',
    })
    expect(Object.keys(payload).filter((key) => /token|secret|key/i.test(key))).toEqual([])
    expect(JSON.stringify(payload)).not.toMatch(/token|secret|api_key/i)
  })

  it('AC-033-02b: same normalized lead is idempotent and different input gets a different event id', () => {
    const a = buildMakePayload(makeLead())
    const b = buildMakePayload(makeLead())
    const changed = buildMakePayload(makeLead({ score: 41 }))
    expect(a.event_id).toMatch(/^rzq_[a-f0-9]{32}$/)
    expect(a.event_id).toBe(b.event_id)
    expect(a.event_id).not.toBe(changed.event_id)
  })

  it('AC-033-03: Make delivery is a single POST with JSON content type, bounded timeout and no retry', async () => {
    process.env.MAKE_QUIZ_WEBHOOK_URL = 'https://hook.make.example/quiz'
    const lead = makeLead()
    const fetchDouble = vi.fn().mockResolvedValue({ ok: true })

    const result = await sendQuizLeadToMake(lead, fetchDouble as unknown as typeof fetch)

    expect(result).toBe(true)
    expect(fetchDouble).toHaveBeenCalledTimes(1)
    const [url, init] = fetchDouble.mock.calls[0]
    expect(url).toBe('https://hook.make.example/quiz')
    expect(init.method).toBe('POST')
    expect(init.headers).toMatchObject({ 'Content-Type': 'application/json' })
    expect(init.signal).toBeInstanceOf(AbortSignal)
    expect(JSON.parse(init.body)).toEqual(buildMakePayload(lead))
  })

  it('AC-033-04: unset or blank MAKE_QUIZ_WEBHOOK_URL skips the network call', async () => {
    delete process.env.MAKE_QUIZ_WEBHOOK_URL
    const fetchDouble = vi.fn()
    const lead = makeLead()

    expect(readMakeWebhookUrl()).toBe('')
    await expect(sendQuizLeadToMake(lead, fetchDouble as unknown as typeof fetch)).resolves.toBe(
      false
    )
    expect(fetchDouble).not.toHaveBeenCalled()

    process.env.MAKE_QUIZ_WEBHOOK_URL = '   '
    expect(readMakeWebhookUrl()).toBe('')
    await expect(sendQuizLeadToMake(lead, fetchDouble as unknown as typeof fetch)).resolves.toBe(
      false
    )
    expect(fetchDouble).not.toHaveBeenCalled()
  })

  it('AC-033-05: Make delivery failure is contained and never logs URL or lead data', async () => {
    process.env.MAKE_QUIZ_WEBHOOK_URL = 'https://hook.make.example/quiz'
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    const lead = makeLead({ telefono: '+34 600 123 456' })

    const rejecting = vi.fn().mockRejectedValue(new Error('network down'))
    await expect(sendQuizLeadToMake(lead, rejecting as unknown as typeof fetch)).resolves.toBe(
      false
    )

    const failing = vi.fn().mockResolvedValue({ ok: false, status: 500 })
    await expect(sendQuizLeadToMake(lead, failing as unknown as typeof fetch)).resolves.toBe(false)

    const joined = JSON.stringify([...errorSpy.mock.calls, ...logSpy.mock.calls])
    expect(joined).not.toContain('https://hook.make.example/quiz')
    expect(joined).not.toContain('ana@acme.es')
    expect(joined).not.toContain('+34 600 123 456')
  })

  it('AC-033-06: .env.example and README document the server-side Make variable', () => {
    const envExample = readFileSync(resolve(process.cwd(), '.env.example'), 'utf8')
    const readme = readFileSync(resolve(process.cwd(), 'README.md'), 'utf8')

    const lines = envExample.split('\n')
    const varIndex = lines.findIndex((line) => /^MAKE_QUIZ_WEBHOOK_URL=/.test(line))
    expect(varIndex).toBeGreaterThan(0)
    expect(lines[varIndex]).toBe('MAKE_QUIZ_WEBHOOK_URL=')
    expect(lines[varIndex - 1]).toMatch(/server-side/i)
    expect(envExample).not.toMatch(/VITE_MAKE/)

    expect(readme).toContain('MAKE_QUIZ_WEBHOOK_URL')
    expect(readme).toMatch(/Make/)
    expect(readme).toMatch(/receives quiz leads/i)
  })
})
