import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { ApiRequest, ApiResponse } from '../../api/_lib/httpTypes'
import { handleQuizNoEncaja } from '../../api/quiz-noencaja'
import { handleQuizSubmit } from '../../api/quiz-submit'

function createMockRes() {
  let statusCode = 0
  let body: unknown = null
  const res: ApiResponse = {
    status(code: number) {
      statusCode = code
      return res
    },
    json(payload: unknown) {
      body = payload
    },
  }
  return { res, getStatus: () => statusCode, getBody: () => body }
}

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
  tags: ['encaja', 'nivel_critico'],
  locale: 'es',
}

const RESEND_URL = 'https://api.resend.com/emails'
const MAKE_URL = 'https://hook.make.example/quiz'
const OPERATOR = 'ops@rexi-ai.com'
const VISITOR = 'ana@acme.es'

function okFetch() {
  return vi.fn().mockResolvedValue({ ok: true, status: 200, text: async () => '' })
}

function bodyOf(call: unknown[]): Record<string, unknown> {
  const init = call[1] as { body?: string }
  return JSON.parse(init.body ?? '{}')
}

function resendTargets(fetchMock: ReturnType<typeof okFetch>): string[] {
  return fetchMock.mock.calls
    .filter(([url]) => url === RESEND_URL)
    .map((call) => (bodyOf(call).to as string[])[0])
}

type FailureMode = 'visitor' | 'operator' | 'makeReject' | 'makeStatus'

function isResendTo(url: string, sent: { to?: string[] }, target: string): boolean {
  return url === RESEND_URL && sent.to?.[0] === target
}

function shouldThrow(mode: FailureMode, url: string, sent: { to?: string[] }): boolean {
  if (mode === 'visitor') return isResendTo(url, sent, VISITOR)
  if (mode === 'operator') return isResendTo(url, sent, OPERATOR)
  return mode === 'makeReject' && url === MAKE_URL
}

function failingFetch(mode: FailureMode) {
  return vi.fn().mockImplementation(async (url: string, init: { body?: string }) => {
    const sent = JSON.parse(init.body ?? '{}')
    if (shouldThrow(mode, url, sent)) {
      throw new Error(`${mode} channel failure`)
    }
    if (mode === 'makeStatus' && url === MAKE_URL) {
      return { ok: false, status: 500, text: async () => 'upstream detail SECRET' }
    }
    return { ok: true, status: 200, text: async () => '' }
  })
}

describe('AC-033 Task 6 — /api/quiz-submit independent channel orchestration', () => {
  const originalEnv = { ...process.env }

  beforeEach(() => {
    process.env.RESEND_API_KEY = 're_test_key'
    process.env.RESEND_FROM = 'RexiAI <info@rexi-ai.com>'
    process.env.OPERATOR_EMAIL = OPERATOR
    process.env.MAKE_QUIZ_WEBHOOK_URL = MAKE_URL
    delete process.env.VITE_LEGAL_EMAIL
  })

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('AC-033-27: valid submission attempts all three channels before responding', async () => {
    const fetchMock = okFetch()
    const out = createMockRes()

    await handleQuizSubmit({ method: 'POST', body: VALID_BODY }, out.res, fetchMock)

    expect(fetchMock).toHaveBeenCalledTimes(3)
    const urls = fetchMock.mock.calls.map(([url]) => url)
    expect(urls.filter((url) => url === RESEND_URL)).toHaveLength(2)
    expect(urls.filter((url) => url === MAKE_URL)).toHaveLength(1)
    const targets = resendTargets(fetchMock)
    expect(targets).toContain(VISITOR)
    expect(targets).toContain(OPERATOR)
  })

  it('AC-033-28: success response carries ok and the three channel flags', async () => {
    const fetchMock = okFetch()
    const out = createMockRes()

    await handleQuizSubmit({ method: 'POST', body: VALID_BODY }, out.res, fetchMock)

    expect(out.getStatus()).toBe(200)
    expect(out.getBody()).toEqual({
      ok: true,
      crmSent: true,
      visitorEmailSent: true,
      operatorEmailSent: true,
    })
  })

  it('AC-033-29: channels are independent in every failure direction', async () => {
    const cases = [
      {
        mode: 'visitor' as const,
        flags: { crmSent: true, visitorEmailSent: false, operatorEmailSent: true },
      },
      {
        mode: 'operator' as const,
        flags: { crmSent: true, visitorEmailSent: true, operatorEmailSent: false },
      },
      {
        mode: 'makeReject' as const,
        flags: { crmSent: false, visitorEmailSent: true, operatorEmailSent: true },
      },
      {
        mode: 'makeStatus' as const,
        flags: { crmSent: false, visitorEmailSent: true, operatorEmailSent: true },
      },
    ]
    for (const testCase of cases) {
      const fetchMock = failingFetch(testCase.mode)
      const out = createMockRes()
      await handleQuizSubmit({ method: 'POST', body: VALID_BODY }, out.res, fetchMock)
      expect(fetchMock).toHaveBeenCalledTimes(3)
      expect(out.getStatus()).toBe(502)
      const body = out.getBody() as { error: { code: string } }
      expect(body.error.code).toBe('DELIVERY_FAILED')
      expect(body).toMatchObject(testCase.flags)
    }
  })

  it('AC-033-30: non-qualified lead triggers all three channels', async () => {
    const fetchMock = okFetch()
    const out = createMockRes()
    const nonQualified = { ...VALID_BODY, encaja: false, nivel: 'no_encaja', coste_oportunidad: 0 }

    await handleQuizSubmit({ method: 'POST', body: nonQualified }, out.res, fetchMock)

    expect(fetchMock).toHaveBeenCalledTimes(3)
    const makeCall = fetchMock.mock.calls.find(([url]) => url === MAKE_URL)
    expect(makeCall).toBeDefined()
    expect(bodyOf(makeCall!)).toMatchObject({ encaja: false })
    expect(resendTargets(fetchMock)).toEqual(expect.arrayContaining([VISITOR, OPERATOR]))
    const visitorCall = fetchMock.mock.calls.find(
      ([url, init]) => url === RESEND_URL && JSON.parse(init.body).to[0] === VISITOR
    )
    expect(JSON.parse(visitorCall![1].body).html).not.toContain('Reserva tu sesión')
    expect(out.getStatus()).toBe(200)
    expect(out.getBody()).toEqual({
      ok: true,
      crmSent: true,
      visitorEmailSent: true,
      operatorEmailSent: true,
    })
  })

  it('AC-033-31: missing MAKE_QUIZ_WEBHOOK_URL returns 503 and still sends emails', async () => {
    delete process.env.MAKE_QUIZ_WEBHOOK_URL
    const fetchMock = okFetch()
    const out = createMockRes()

    await handleQuizSubmit({ method: 'POST', body: VALID_BODY }, out.res, fetchMock)

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls.every(([url]) => url === RESEND_URL)).toBe(true)
    expect(out.getStatus()).toBe(503)
    expect(out.getBody()).toEqual({
      error: { code: 'MAKE_NOT_CONFIGURED', message: expect.any(String) },
      crmSent: false,
      visitorEmailSent: true,
      operatorEmailSent: true,
    })
  })

  it('AC-033-32: missing Resend config returns 503 and still forwards to Make', async () => {
    delete process.env.RESEND_API_KEY
    const fetchMock = okFetch()
    const out = createMockRes()

    await handleQuizSubmit({ method: 'POST', body: VALID_BODY }, out.res, fetchMock)

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe(MAKE_URL)
    expect(out.getStatus()).toBe(503)
    expect(out.getBody()).toEqual({
      error: { code: 'EMAIL_NOT_CONFIGURED', message: expect.any(String) },
      crmSent: true,
      visitorEmailSent: false,
      operatorEmailSent: false,
    })

    delete process.env.MAKE_QUIZ_WEBHOOK_URL
    const fetchUnset = okFetch()
    const outBoth = createMockRes()
    await handleQuizSubmit({ method: 'POST', body: VALID_BODY }, outBoth.res, fetchUnset)
    expect(fetchUnset).not.toHaveBeenCalled()
    expect(outBoth.getStatus()).toBe(503)
    expect(outBoth.getBody()).toEqual({
      error: { code: 'EMAIL_NOT_CONFIGURED', message: expect.any(String) },
      crmSent: false,
      visitorEmailSent: false,
      operatorEmailSent: false,
    })
  })

  it('AC-033-33: delivery failure response is bounded and carries no PII or secrets', async () => {
    const fetchMock = failingFetch('makeStatus')
    const out = createMockRes()

    await handleQuizSubmit({ method: 'POST', body: VALID_BODY }, out.res, fetchMock)

    expect(out.getStatus()).toBe(502)
    const body = out.getBody() as Record<string, unknown>
    expect(Object.keys(body).sort()).toEqual([
      'crmSent',
      'error',
      'operatorEmailSent',
      'visitorEmailSent',
    ])
    expect(Object.keys(body.error as Record<string, unknown>).sort()).toEqual(['code', 'message'])
    const serialized = JSON.stringify(body)
    for (const forbidden of [
      'ana@acme.es',
      '+34 600 123 456',
      're_test_key',
      MAKE_URL,
      'upstream detail',
      'SECRET',
    ]) {
      expect(serialized).not.toContain(forbidden)
    }
  })

  it('AC-033-34: method and payload errors make zero outbound calls', async () => {
    const fetchGet = okFetch()
    const outGet = createMockRes()
    await handleQuizSubmit({ method: 'GET' } as ApiRequest, outGet.res, fetchGet)
    expect(outGet.getStatus()).toBe(405)
    expect(fetchGet).not.toHaveBeenCalled()

    const fetchBad = okFetch()
    const outBad = createMockRes()
    await handleQuizSubmit(
      { method: 'POST', body: { nombre: '', email: 'bad' } },
      outBad.res,
      fetchBad
    )
    expect(outBad.getStatus()).toBe(400)
    expect(fetchBad).not.toHaveBeenCalled()

    const fetchNoEncaja = okFetch()
    const outNoEncaja = createMockRes()
    await handleQuizNoEncaja(
      {
        method: 'POST',
        body: {
          nombre: 'Lucía',
          email: 'lucia@micro.es',
          mensaje: 'Necesito revisar un caso particular',
          disqualify_reason: 'menos_20_empleados',
          score: 0,
        },
      },
      outNoEncaja.res,
      fetchNoEncaja
    )
    expect(outNoEncaja.getStatus()).toBe(200)
    expect(outNoEncaja.getBody()).toEqual({ ok: true })
    expect(fetchNoEncaja).toHaveBeenCalledTimes(1)
    expect(fetchNoEncaja.mock.calls[0][0]).toBe(RESEND_URL)
    expect(bodyOf(fetchNoEncaja.mock.calls[0]).to).toEqual([OPERATOR])
  })
})
