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

function fakeFetch() {
  return vi.fn().mockResolvedValue({ ok: true, status: 200, text: async () => '' })
}

const VALID_QUIZ_BODY = {
  nombre: 'Ana <script>alert(1)</script>',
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
  disqualify_reason: '',
  entorno_otro: '',
  answers: { entorno: 'm365', empleados: '50_150' },
  tags: ['encaja', 'nivel_critico'],
  utm_source: 'meta',
  utm_campaign: 'dlp_q1',
  fbp: 'fb.1.1700000000.42',
  fbc: 'fb.1.1700000000.click123',
  event_source_url: 'https://www.rexi-ai.com/quiz',
}

function resendCalls(fetchMock: ReturnType<typeof fakeFetch>) {
  return fetchMock.mock.calls.filter(([url]) => url === 'https://api.resend.com/emails')
}

function operatorPayload(fetchMock: ReturnType<typeof fakeFetch>) {
  const call = resendCalls(fetchMock).find(([, init]) => {
    const sent = JSON.parse(init.body)
    return sent.to[0] === 'info@rexi-ai.com'
  })
  return call ? JSON.parse(call[1].body) : null
}

describe('Vercel serverless quiz endpoints (/api/quiz-submit & /api/quiz-noencaja)', () => {
  const originalEnv = { ...process.env }

  beforeEach(() => {
    process.env.RESEND_API_KEY = 're_test_key'
    process.env.RESEND_FROM = 'RexiAI <info@rexi-ai.com>'
    process.env.OPERATOR_EMAIL = 'info@rexi-ai.com'
    process.env.MAKE_QUIZ_WEBHOOK_URL = 'https://hook.make.example/quiz'
  })

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('rejects non-POST requests with 405', async () => {
    const fetchMock = fakeFetch()
    const out1 = createMockRes()
    await handleQuizSubmit({ method: 'GET' } as ApiRequest, out1.res, fetchMock)
    expect(out1.getStatus()).toBe(405)

    const out2 = createMockRes()
    await handleQuizNoEncaja({ method: 'GET' } as ApiRequest, out2.res, fetchMock)
    expect(out2.getStatus()).toBe(405)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('rejects invalid payloads with 400', async () => {
    const fetchMock = fakeFetch()
    const out1 = createMockRes()
    await handleQuizSubmit(
      { method: 'POST', body: { nombre: '', email: 'bad' } },
      out1.res,
      fetchMock
    )
    expect(out1.getStatus()).toBe(400)

    const out2 = createMockRes()
    await handleQuizNoEncaja(
      { method: 'POST', body: { nombre: 'Ana', email: 'ana@acme.es', mensaje: '' } },
      out2.res,
      fetchMock
    )
    expect(out2.getStatus()).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('returns 503 EMAIL_NOT_CONFIGURED when Resend credentials are missing', async () => {
    delete process.env.RESEND_API_KEY
    const fetchMock = fakeFetch()
    const out = createMockRes()
    await handleQuizSubmit({ method: 'POST', body: VALID_QUIZ_BODY }, out.res, fetchMock)
    expect(out.getStatus()).toBe(503)
    expect((out.getBody() as { error: { code: string } }).error.code).toBe('EMAIL_NOT_CONFIGURED')
  })

  it('sends the escaped Resend operator notice through the shared Resend helper', async () => {
    const fetchMock = fakeFetch()
    const out = createMockRes()

    await handleQuizSubmit({ method: 'POST', body: VALID_QUIZ_BODY }, out.res, fetchMock)

    expect(out.getStatus()).toBe(200)
    expect(out.getBody()).toEqual({
      ok: true,
      crmSent: true,
      visitorEmailSent: true,
      operatorEmailSent: true,
    })
    expect(fetchMock).toHaveBeenCalledTimes(3)
    const sent = operatorPayload(fetchMock)
    expect(sent).not.toBeNull()
    expect(sent.to).toEqual(['info@rexi-ai.com'])
    expect(sent.from).toBe('RexiAI <info@rexi-ai.com>')
    expect(sent.reply_to).toBe('ana@acme.es')
    expect(sent.subject).toContain('CUALIFICADO (95/100)')
    expect(sent.html).not.toContain('<script>')
    expect(sent.html).toContain('&lt;script&gt;')
    expect(sent.html).toContain('<p>Nuevo lead de diagnóstico RexiAI (CRITICO)</p>')
    expect(sent.text).toContain('Nombre: Ana <script>alert(1)</script> | Empresa: Acme SL')
    expect(sent.text).toContain('Microsoft 365 (Teams, SharePoint, OneDrive, Outlook)')
    expect(sent.text).toContain('28.800 €/año')
    expect(sent.text).toContain('Tags: encaja, nivel_critico')
  })

  it('returns 502 DELIVERY_FAILED with bounded Resend diagnostics when Resend rejects the key', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const resendError = JSON.stringify({
      statusCode: 400,
      name: 'validation_error',
      message: 'API key is invalid',
    })
    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      if (url === 'https://api.resend.com/emails') {
        return { ok: false, status: 400, text: vi.fn().mockResolvedValue(resendError) }
      }
      return { ok: true, status: 200, text: async () => '' }
    })
    const out = createMockRes()

    await handleQuizSubmit({ method: 'POST', body: VALID_QUIZ_BODY }, out.res, fetchMock)

    expect(out.getStatus()).toBe(502)
    expect(out.getBody()).toEqual({
      error: { code: 'DELIVERY_FAILED', message: 'Failed to deliver quiz lead' },
      crmSent: true,
      visitorEmailSent: false,
      operatorEmailSent: false,
    })
    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(errorSpy).toHaveBeenCalledTimes(2)
    const logged = String(errorSpy.mock.calls[0][0])
    expect(logged).toContain('[quiz-email] Resend HTTP 400')
    expect(logged).toContain('API key is invalid')
    expect(logged).not.toContain('re_test_key')
    expect(logged.length).toBeLessThan(340)
  })

  it('reuses the existing EMAIL_TO and EMAIL_FROM variables when quiz aliases are absent', async () => {
    delete process.env.OPERATOR_EMAIL
    delete process.env.RESEND_FROM
    process.env.EMAIL_TO = 'info@rexi-ai.com'
    process.env.EMAIL_FROM = 'RexiAI <info@rexi-ai.com>'
    const fetchMock = fakeFetch()
    const out = createMockRes()

    await handleQuizSubmit({ method: 'POST', body: VALID_QUIZ_BODY }, out.res, fetchMock)

    expect(out.getStatus()).toBe(200)
    const sent = operatorPayload(fetchMock)
    expect(sent.to).toEqual(['info@rexi-ai.com'])
    expect(sent.from).toBe('RexiAI <info@rexi-ai.com>')
  })

  it('sends Resend operator email for /api/quiz-noencaja follow-up submissions without touching Make', async () => {
    const fetchMock = fakeFetch()
    const out = createMockRes()

    await handleQuizNoEncaja(
      {
        method: 'POST',
        body: {
          nombre: 'Lucía',
          email: 'lucia@micro.es',
          mensaje: 'Somos 18 pero crecemos a 30 este trimestre',
          disqualify_reason: 'menos_20_empleados',
          score: 0,
        },
      },
      out.res,
      fetchMock
    )

    expect(out.getStatus()).toBe(200)
    expect(out.getBody()).toEqual({ ok: true })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.resend.com/emails')
    const sent = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(sent.subject).toContain('No-Encaja')
    expect(sent.text).toContain('Somos 18 pero crecemos a 30 este trimestre')
  })
})
