import { afterEach, describe, expect, it, vi } from 'vitest'

import type { ApiRequest, ApiResponse } from '../../api/_lib/httpTypes'
import { parseNoEncajaSubmit, parseQuizSubmit } from '../../api/_lib/quiz/parseQuizSubmit'
import {
  buildNoEncajaOperatorEmail,
  buildQuizOperatorEmail,
  QUESTION_LABELS,
} from '../../api/_lib/quiz/quizEmailBody'
import {
  readCompanyReplyEmail,
  readResendConfig,
  sendResendEmail,
} from '../../api/_lib/quiz/resendEmail'
import { handleQuizNoEncaja } from '../../api/quiz-noencaja'
import { handleQuizSubmit } from '../../api/quiz-submit'
import { QUIZ_QUESTIONS, ROL_OPTIONS } from '../domain/quizQuestions'
import {
  buildNoEncajaWebhookPayload,
  buildQuizWebhookPayload,
  postWebhook,
} from '../domain/quizWebhook'

const LEAD = {
  nombre: 'Ana',
  empresa: '',
  email: 'ana@acme.es',
  telefono: '',
  rol: '',
  score: 0,
  encaja: false,
  nivel: '',
  horasAnuales: 0,
  diasLaborablesAnuales: 0,
  costeOportunidad: 0,
  disqualifyReason: '',
  entornoOtro: '',
  answers: {},
  tags: [],
  locale: 'es' as const,
  utmSource: '',
  utmMedium: '',
  utmCampaign: '',
  fbclid: '',
  fbp: '',
  fbc: '',
  eventSourceUrl: '',
}

const EMPTY_ATTR = {
  utm_source: '',
  utm_medium: '',
  utm_campaign: '',
  utm_content: '',
  utm_term: '',
  fbclid: '',
  landing_url: '',
  query_params: '',
}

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

function questionOptionLabel(questionId: string, value: string): string {
  const question = QUIZ_QUESTIONS.find((q) => q.id === questionId)
  return question?.options.find((o) => o.value === value)?.label ?? ''
}

describe('quiz email body, parser, webhook, resend and endpoint edge coverage', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('covers operator and no-encaja email bodies across empty and rich leads', () => {
    expect(QUESTION_LABELS).toEqual({
      entorno: 'Entorno',
      ia_confidencial: 'Uso de IA pública',
      normativa_brechas: 'Presión normativa',
      horas_manuales: 'Horas manuales/semana',
      empleados: 'Tamaño empresa',
    })

    const empty = buildQuizOperatorEmail(LEAD)
    const emptyLines = [
      'Nuevo lead de diagnóstico RexiAI (DESCONOCIDO)',
      'Nombre: Ana | Empresa: Sin empresa',
      'Email: ana@acme.es | Teléfono: No indicado',
      'Rol: No indicado',
      'Score: 0/100 | Encaja: No',
      'Impacto estimado: 0 h/año (0 días laborables)',
      'Entorno: N/A',
      'Tags: -',
      'UTM: directo / -',
    ]
    expect(empty.subject).toBe('[RexiAI Quiz] No encaja (0/100) — Ana (Sin empresa)')
    expect(empty.text).toBe(emptyLines.join('\n'))
    expect(empty.html).toBe(emptyLines.map((l) => `<p>${l}</p>`).join('\n'))
    expect(empty.replyTo).toBe('ana@acme.es')
    expect(buildQuizOperatorEmail({ ...LEAD, email: '' }).replyTo).toBeUndefined()

    const rolLabel = ROL_OPTIONS.find((o) => o.value === 'yo')?.label ?? ''
    const entornoLabel = questionOptionLabel('entorno', 'm365')
    const rich = buildQuizOperatorEmail({
      ...LEAD,
      empresa: '  Acme SL  ',
      telefono: '  +34 600  ',
      rol: 'yo',
      score: 95,
      encaja: true,
      nivel: ' critico ',
      horasAnuales: 576,
      diasLaborablesAnuales: 72,
      costeOportunidad: 28800,
      disqualifyReason: 'menos_20_empleados',
      entornoOtro: 'Azure',
      answers: { entorno: 'm365', ia_confidencial: 'desconocido_valor', otra: 'valor' },
      tags: ['encaja', 'nivel_critico'],
      utmSource: ' meta ',
      utmCampaign: ' dlp ',
      eventSourceUrl: 'https://example.com/quiz',
    })
    const richLines = [
      'Nuevo lead de diagnóstico RexiAI (CRITICO)',
      'Nombre: Ana | Empresa: Acme SL',
      'Email: ana@acme.es | Teléfono: +34 600',
      `Rol: ${rolLabel}`,
      'Score: 95/100 | Encaja: Sí',
      'Impacto estimado: 576 h/año (72 días laborables) · 28.800 €/año',
      `Entorno: ${entornoLabel} (Azure)`,
      'Tags: encaja, nivel_critico',
      'UTM: meta / dlp',
      'URL origen: https://example.com/quiz',
      'Motivo descarte: menos_20_empleados',
      'Respuestas:',
      `• Entorno: ${entornoLabel}`,
      '• Uso de IA pública: desconocido_valor',
      '• otra: valor',
    ]
    expect(rich.subject).toBe('[RexiAI Quiz] CUALIFICADO (95/100) — Ana (Acme SL)')
    expect(rich.text).toBe(richLines.join('\n'))
    expect(rich.replyTo).toBe('ana@acme.es')

    const noEncajaRich = buildNoEncajaOperatorEmail({
      nombre: 'Lucía',
      email: 'lucia@micro.es',
      mensaje: 'Somos 18',
      disqualifyReason: 'menos_20_empleados',
      score: 30,
      entornoOtro: 'Azure',
      answers: { entorno: 'm365' },
      utmSource: 'meta',
      utmCampaign: 'dlp',
      eventSourceUrl: 'https://example.com/no',
    })
    expect(noEncajaRich.subject).toBe('[RexiAI No-Encaja] Consulta de Lucía')
    expect(noEncajaRich.text).toBe(
      [
        'Consulta desde rama no-encaja de RexiAI',
        'Nombre: Lucía | Email: lucia@micro.es',
        'Score previo: 30/100 | Motivo: menos_20_empleados',
        'Mensaje: Somos 18',
        'UTM: meta / dlp',
        'URL origen: https://example.com/no',
        'Respuestas:',
        `• Entorno: ${entornoLabel}`,
        'Entorno (otro): Azure',
      ].join('\n')
    )
    expect(noEncajaRich.replyTo).toBe('lucia@micro.es')

    const noEncajaEmpty = buildNoEncajaOperatorEmail({
      nombre: 'Lucía',
      email: '',
      mensaje: 'Hola',
      disqualifyReason: '',
      score: 0,
      entornoOtro: '',
      answers: {},
      utmSource: '',
      utmCampaign: '',
      eventSourceUrl: '',
    })
    expect(noEncajaEmpty.text).toBe(
      [
        'Consulta desde rama no-encaja de RexiAI',
        'Nombre: Lucía | Email: ',
        'Score previo: 0/100',
        'Mensaje: Hola',
        'UTM: directo / -',
      ].join('\n')
    )
    expect(noEncajaEmpty.replyTo).toBeUndefined()
  })

  it('covers parseQuizSubmit and parseNoEncajaSubmit branches', () => {
    expect(parseQuizSubmit(null)).toBeNull()
    expect(parseQuizSubmit([])).toBeNull()
    expect(parseQuizSubmit('x')).toBeNull()
    expect(parseQuizSubmit({ nombre: '  ', email: 'ana@acme.es' })).toBeNull()
    expect(parseQuizSubmit({ nombre: 'Ana', email: 'ana@acme' })).toBeNull()
    expect(parseQuizSubmit({ nombre: 'Ana', email: 'ana acme.es' })).toBeNull()
    expect(parseQuizSubmit({ nombre: 'Ana' })).toBeNull()

    const full = parseQuizSubmit({
      nombre: '  Ana  ',
      email: ' ana@acme.es ',
      empresa: 123,
      telefono: ' +34 600 ',
      rol: 'yo',
      score: 100,
      encaja: 'yes',
      nivel: ' critico ',
      horas_anuales: '576',
      dias_laborables_anuales: 72,
      coste_oportunidad: 28800,
      disqualify_reason: ' menos_20_empleados ',
      entorno_otro: ' Azure ',
      answers: { entorno: ' m365 ', ignorada: 5, ['k'.repeat(80)]: 'v'.repeat(250) },
      tags: [' encaja ', 5, 'nivel_critico'],
      locale: ' en ',
      utm_source: ' meta ',
      utm_medium: ' cpc ',
      utm_campaign: ' dlp ',
      fbclid: ' fbclid ',
      fbp: ' fbp ',
      fbc: ' fbc ',
      event_source_url: ' https://example.com ',
    })
    expect(full).not.toBeNull()
    expect(full).toMatchObject({
      nombre: 'Ana',
      email: 'ana@acme.es',
      empresa: '',
      telefono: '+34 600',
      rol: 'yo',
      score: 100,
      encaja: true,
      nivel: 'critico',
      horasAnuales: 0,
      diasLaborablesAnuales: 72,
      costeOportunidad: 28800,
      disqualifyReason: 'menos_20_empleados',
      entornoOtro: 'Azure',
      locale: 'en',
      utmSource: 'meta',
      utmMedium: 'cpc',
      utmCampaign: 'dlp',
      fbclid: 'fbclid',
      fbp: 'fbp',
      fbc: 'fbc',
      eventSourceUrl: 'https://example.com',
    })
    expect(full!.answers.entorno).toBe('m365')
    expect(full!.answers.ignorada).toBeUndefined()
    expect(Object.keys(full!.answers).some((key) => key.length === 64)).toBe(true)
    expect(Object.values(full!.answers).some((val) => val.length === 200)).toBe(true)
    expect(full!.tags).toEqual(['encaja', 'nivel_critico'])

    expect(parseQuizSubmit({ nombre: 'Ana', email: 'ana@acme.es', score: 0 })).not.toBeNull()
    expect(parseQuizSubmit({ nombre: 'Ana', email: 'ana@acme.es', score: 101 })).toBeNull()
    expect(parseQuizSubmit({ nombre: 'Ana', email: 'ana@acme.es', score: -1 })).toBeNull()
    expect(parseQuizSubmit({ nombre: 'Ana', email: 'ana@acme.es', score: Number.NaN })?.score).toBe(
      0
    )
    expect(
      parseQuizSubmit({
        nombre: 'Ana',
        email: 'ana@acme.es',
        answers: ['bad'],
        tags: 'bad',
      })?.answers
    ).toEqual({})
    expect(
      parseQuizSubmit({ nombre: 'Ana', email: 'ana@acme.es', answers: null })?.answers
    ).toEqual({})
    expect(parseQuizSubmit({ nombre: 'Ana', email: 'ana@acme.es', tags: 'bad' })?.tags).toEqual([])

    expect(parseNoEncajaSubmit(null)).toBeNull()
    expect(parseNoEncajaSubmit({ nombre: 'Ana', email: 'ana@acme.es', mensaje: '  ' })).toBeNull()
    const noEncaja = parseNoEncajaSubmit({
      nombre: ' Lucía ',
      email: ' lucia@micro.es ',
      mensaje: ' Hola ',
      disqualify_reason: ' menos_20_empleados ',
      score: 30,
      entorno_otro: ' Azure ',
      answers: { entorno: ' m365 ' },
      utm_source: ' meta ',
      utm_campaign: ' dlp ',
      event_source_url: ' https://example.com ',
    })
    expect(noEncaja).toMatchObject({
      nombre: 'Lucía',
      email: 'lucia@micro.es',
      mensaje: 'Hola',
      disqualifyReason: 'menos_20_empleados',
      score: 30,
      entornoOtro: 'Azure',
      answers: { entorno: 'm365' },
      utmSource: 'meta',
      utmCampaign: 'dlp',
      eventSourceUrl: 'https://example.com',
    })
  })

  it('covers quiz webhook payloads and postWebhook options', async () => {
    const evaluation = {
      score: 95,
      encaja: true,
      nivel: 'critico',
      horasAnuales: 576,
      diasLaborablesAnuales: 72,
      costeOportunidad: 28800,
      disqualifyReason: null,
      entorno_otro: '',
      tags: ['encaja'],
      categories: [],
      factors: {},
    } as never
    const input = {
      answers: { entorno: 'm365' } as never,
      rol: 'yo' as const,
      evaluation,
      contact: { nombre: 'Ana', empresa: 'Acme', email: 'ana@acme.es', telefono: '+34' },
      attribution: {
        utm_source: 'meta',
        utm_medium: 'cpc',
        utm_campaign: 'dlp',
        utm_content: 'ad',
        utm_term: 'm365',
        fbclid: 'click',
        landing_url: 'https://example.com',
        query_params: '?utm_source=meta',
      },
      metaCookies: { fbp: 'fbp', fbc: 'fbc' },
      eventSourceUrl: 'https://example.com/quiz',
      locale: 'en' as const,
    }
    expect(buildQuizWebhookPayload(input)).toMatchObject({
      entorno_otro: '',
      score: 95,
      nivel: 'critico',
      encaja: true,
      horas_anuales: 576,
      dias_laborables_anuales: 72,
      coste_oportunidad: 28800,
      disqualify_reason: null,
      nombre: 'Ana',
      empresa: 'Acme',
      email: 'ana@acme.es',
      telefono: '+34',
      rol: 'yo',
      utm_source: 'meta',
      utm_medium: 'cpc',
      utm_campaign: 'dlp',
      utm_content: 'ad',
      utm_term: 'm365',
      fbclid: 'click',
      landing_url: 'https://example.com',
      query_params: '?utm_source=meta',
      fbp: 'fbp',
      fbc: 'fbc',
      event_source_url: 'https://example.com/quiz',
      tags: ['encaja'],
      locale: 'en',
    })

    expect(
      buildNoEncajaWebhookPayload({
        nombre: 'Lucía',
        email: 'lucia@micro.es',
        mensaje: 'Hola',
        disqualifyReason: 'menos_20_empleados',
        score: 30,
        entornoOtro: 'Azure',
        answers: { entorno: 'otro' } as never,
        attribution: { ...EMPTY_ATTR, utm_source: 'meta', fbclid: 'x' },
        metaCookies: { fbp: 'fbp', fbc: 'fbc' },
        eventSourceUrl: 'https://example.com/no',
      })
    ).toMatchObject({
      nombre: 'Lucía',
      email: 'lucia@micro.es',
      mensaje: 'Hola',
      disqualify_reason: 'menos_20_empleados',
      score: 30,
      entorno_otro: 'Azure',
      utm_source: 'meta',
      fbclid: 'x',
      fbp: 'fbp',
      fbc: 'fbc',
      event_source_url: 'https://example.com/no',
    })

    const fetchOk = vi.fn().mockResolvedValue({ ok: true })
    await expect(postWebhook(undefined, { a: 1 }, { fetchImpl: fetchOk })).resolves.toBe(false)
    await expect(postWebhook('   ', { a: 1 }, { fetchImpl: fetchOk })).resolves.toBe(false)
    expect(fetchOk).not.toHaveBeenCalled()

    const timeoutCalls: number[] = []
    vi.stubGlobal('AbortSignal', {
      timeout: (ms: number) => {
        timeoutCalls.push(ms)
        return new AbortController().signal
      },
    })
    await expect(
      postWebhook('https://hook.example', { a: 1 }, { fetchImpl: fetchOk })
    ).resolves.toBe(true)
    await expect(
      postWebhook(' https://hook.example ', { a: 2 }, { fetchImpl: fetchOk, timeoutMs: 123 })
    ).resolves.toBe(true)
    expect(timeoutCalls).toEqual([4000, 123])
    expect(fetchOk.mock.calls[0][0]).toBe('https://hook.example')
    expect(fetchOk.mock.calls[0][1].body).toBe('{"a":1}')
    expect(fetchOk.mock.calls[0][1].method).toBe('POST')
    expect(fetchOk.mock.calls[0][1].headers).toEqual({ 'Content-Type': 'application/json' })
    expect(fetchOk.mock.calls[0][1].signal).toBeTruthy()
    vi.stubGlobal('AbortSignal', undefined)
    const fetchNoSignal = vi.fn().mockResolvedValue({ ok: true })
    await postWebhook('https://hook.example', { a: 1 }, { fetchImpl: fetchNoSignal })
    expect(fetchNoSignal.mock.calls[0][1]).not.toHaveProperty('signal')
    vi.stubGlobal('AbortSignal', { timeout: 'not-a-function' })
    const fetchNoTimeout = vi.fn().mockResolvedValue({ ok: true })
    await postWebhook('https://hook.example', { a: 1 }, { fetchImpl: fetchNoTimeout })
    expect(fetchNoTimeout.mock.calls[0][1]).not.toHaveProperty('signal')
    vi.unstubAllGlobals()

    const fetchFalse = vi.fn().mockResolvedValue({ ok: false })
    await expect(postWebhook('https://hook.example', {}, { fetchImpl: fetchFalse })).resolves.toBe(
      false
    )
    const fetchReject = vi.fn().mockRejectedValue(new Error('down'))
    await expect(postWebhook('https://hook.example', {}, { fetchImpl: fetchReject })).resolves.toBe(
      false
    )
  })

  it('covers resend config, headers, failure details and reply_to omission', async () => {
    delete process.env.RESEND_FROM
    delete process.env.EMAIL_FROM
    process.env.RESEND_API_KEY = '  re_test_key  '
    process.env.OPERATOR_EMAIL = '  ops@rexi-ai.com  '
    delete process.env.EMAIL_TO
    delete process.env.VITE_LEGAL_EMAIL
    const config = readResendConfig()!
    expect(config).toEqual({
      apiKey: 're_test_key',
      from: 'onboarding@resend.dev',
      to: 'ops@rexi-ai.com',
      companyReplyTo: 'info@rexi-ai.com',
    })
    expect(readCompanyReplyEmail()).toBe('info@rexi-ai.com')

    delete process.env.RESEND_API_KEY
    expect(readResendConfig()).toBeNull()
    process.env.RESEND_API_KEY = 'key'
    delete process.env.OPERATOR_EMAIL
    process.env.EMAIL_TO = '   '
    expect(readResendConfig()).toBeNull()
    process.env.EMAIL_TO = ' backup@rexi-ai.com '
    expect(readResendConfig()?.to).toBe('backup@rexi-ai.com')

    const baseEmail = { subject: 'S', text: 'T', html: '<p>H</p>' }
    const fetchDouble = vi.fn().mockResolvedValue({ ok: true })
    await sendResendEmail(baseEmail, config, {
      to: 'dest@example.com',
      fetchImpl: fetchDouble,
    })
    const [url, init] = fetchDouble.mock.calls[0]
    expect(url).toBe('https://api.resend.com/emails')
    expect(init.method).toBe('POST')
    expect(init.headers).toEqual({
      Authorization: 'Bearer re_test_key',
      'Content-Type': 'application/json',
    })
    expect(JSON.parse(init.body)).toEqual({
      from: 'onboarding@resend.dev',
      to: ['dest@example.com'],
      subject: 'S',
      text: 'T',
      html: '<p>H</p>',
    })
    expect(JSON.parse(init.body)).not.toHaveProperty('reply_to')

    await sendResendEmail({ ...baseEmail, replyTo: 'reply@rexi-ai.com' }, config, {
      to: 'dest@example.com',
      fetchImpl: fetchDouble,
    })
    expect(JSON.parse(fetchDouble.mock.calls[1][1].body).reply_to).toBe('reply@rexi-ai.com')

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const fetchNoText = vi.fn().mockResolvedValue({ ok: false, status: 503 })
    await expect(
      sendResendEmail(baseEmail, config, { to: 'x@y.z', fetchImpl: fetchNoText })
    ).resolves.toBe(false)
    expect(String(errorSpy.mock.calls[0][0])).toBe('[quiz-email] Resend HTTP 503: ')
    const fetchBadText = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: vi.fn().mockRejectedValue(new Error('no body')),
    })
    await expect(
      sendResendEmail(baseEmail, config, { to: 'x@y.z', fetchImpl: fetchBadText })
    ).resolves.toBe(false)
    expect(String(errorSpy.mock.calls[1][0])).toBe('[quiz-email] Resend HTTP 500: ')
    const fetchReject = vi.fn().mockRejectedValue(new Error('down'))
    await expect(
      sendResendEmail(baseEmail, config, { to: 'x@y.z', fetchImpl: fetchReject })
    ).resolves.toBe(false)
  })

  it('covers exact endpoint error bodies and messages', async () => {
    process.env.RESEND_API_KEY = 're_test_key'
    process.env.OPERATOR_EMAIL = 'ops@rexi-ai.com'
    process.env.MAKE_QUIZ_WEBHOOK_URL = 'https://hook.make.example/quiz'

    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 })
    const getOut = createMockRes()
    await handleQuizSubmit({ method: 'GET' } as ApiRequest, getOut.res, fetchMock)
    expect(getOut.getStatus()).toBe(405)
    expect(getOut.getBody()).toEqual({
      error: { code: 'METHOD_NOT_ALLOWED', message: 'Use POST' },
    })
    const badOut = createMockRes()
    await handleQuizSubmit({ method: 'POST', body: {} }, badOut.res, fetchMock)
    expect(badOut.getStatus()).toBe(400)
    expect(badOut.getBody()).toEqual({
      error: { code: 'INVALID_PAYLOAD', message: 'Invalid quiz payload' },
    })
    expect(fetchMock).not.toHaveBeenCalled()

    const noEmailEnv = { ...process.env }
    delete process.env.RESEND_API_KEY
    const emailOut = createMockRes()
    const fetchMake = vi.fn().mockResolvedValue({ ok: true })
    await handleQuizSubmit(
      {
        method: 'POST',
        body: { nombre: 'Ana', email: 'ana@acme.es', score: 50 },
      },
      emailOut.res,
      fetchMake
    )
    expect(emailOut.getBody()).toEqual({
      error: { code: 'EMAIL_NOT_CONFIGURED', message: 'Email delivery is not configured' },
      crmSent: true,
      visitorEmailSent: false,
      operatorEmailSent: false,
    })
    process.env = { ...noEmailEnv }

    delete process.env.MAKE_QUIZ_WEBHOOK_URL
    const makeOut = createMockRes()
    await handleQuizSubmit(
      {
        method: 'POST',
        body: { nombre: 'Ana', email: 'ana@acme.es', score: 50 },
      },
      makeOut.res,
      vi.fn().mockResolvedValue({ ok: true })
    )
    expect(makeOut.getBody()).toEqual({
      error: { code: 'MAKE_NOT_CONFIGURED', message: 'CRM delivery is not configured' },
      crmSent: false,
      visitorEmailSent: true,
      operatorEmailSent: true,
    })
    process.env.MAKE_QUIZ_WEBHOOK_URL = 'https://hook.make.example/quiz'

    const failOut = createMockRes()
    const failFetch = vi.fn().mockResolvedValue({ ok: false, status: 500 })
    await handleQuizSubmit(
      {
        method: 'POST',
        body: { nombre: 'Ana', email: 'ana@acme.es', score: 50 },
      },
      failOut.res,
      failFetch
    )
    expect(failOut.getBody()).toEqual({
      error: { code: 'DELIVERY_FAILED', message: 'Failed to deliver quiz lead' },
      crmSent: false,
      visitorEmailSent: false,
      operatorEmailSent: false,
    })

    const noEncajaGet = createMockRes()
    await handleQuizNoEncaja({ method: 'GET' } as ApiRequest, noEncajaGet.res, fetchMock)
    expect(noEncajaGet.getStatus()).toBe(405)
    expect(noEncajaGet.getBody()).toEqual({
      error: { code: 'METHOD_NOT_ALLOWED', message: 'Use POST' },
    })
    const noEncajaBad = createMockRes()
    await handleQuizNoEncaja({ method: 'POST', body: {} }, noEncajaBad.res, fetchMock)
    expect(noEncajaBad.getStatus()).toBe(400)
    expect(noEncajaBad.getBody()).toEqual({
      error: { code: 'INVALID_PAYLOAD', message: 'Invalid follow-up payload' },
    })

    const noEncajaNoConfig = createMockRes()
    delete process.env.RESEND_API_KEY
    await handleQuizNoEncaja(
      {
        method: 'POST',
        body: { nombre: 'Ana', email: 'ana@acme.es', mensaje: 'Hola' },
      },
      noEncajaNoConfig.res,
      fetchMock
    )
    expect(noEncajaNoConfig.getStatus()).toBe(503)
    expect(noEncajaNoConfig.getBody()).toEqual({
      error: { code: 'EMAIL_NOT_CONFIGURED', message: 'Email delivery is not configured' },
    })
    process.env.RESEND_API_KEY = 're_test_key'

    const noEncajaFail = createMockRes()
    await handleQuizNoEncaja(
      {
        method: 'POST',
        body: { nombre: 'Ana', email: 'ana@acme.es', mensaje: 'Hola' },
      },
      noEncajaFail.res,
      vi.fn().mockResolvedValue({ ok: false, status: 500, text: async () => 'err' })
    )
    expect(noEncajaFail.getStatus()).toBe(502)
    expect(noEncajaFail.getBody()).toEqual({
      error: { code: 'EMAIL_ERROR', message: 'Failed to deliver follow-up notification' },
    })
  })
})
