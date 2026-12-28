import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  parseNoEncajaSubmit,
  parseQuizSubmit,
  type QuizSubmitPayload,
} from '../../api/_lib/quiz/parseQuizSubmit'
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
import { QUIZ_QUESTIONS, ROL_OPTIONS } from '../domain/quizQuestions'
import {
  buildNoEncajaWebhookPayload,
  buildQuizWebhookPayload,
  postWebhook,
} from '../domain/quizWebhook'

const LEAD: QuizSubmitPayload = {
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
  locale: 'es',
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

function questionOptionLabel(questionId: string, value: string): string {
  const question = QUIZ_QUESTIONS.find((q) => q.id === questionId)
  return question?.options.find((o) => o.value === value)?.label ?? ''
}

describe('quiz email body, parser, webhook and resend edge coverage', () => {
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
    expect(empty.subject).toBe('[RexiAI Quiz] No encaja (0/100) — Ana (Sin empresa)')
    expect(empty.text).toContain('Nuevo lead de diagnóstico RexiAI (DESCONOCIDO)')
    expect(empty.html).toBe(
      empty.text
        .split('\n')
        .map((l) => `<p>${l}</p>`)
        .join('\n')
    )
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
    expect(rich.subject).toBe('[RexiAI Quiz] CUALIFICADO (95/100) — Ana (Acme SL)')
    expect(rich.text).toContain(`Rol: ${rolLabel}`)
    expect(rich.text).toContain(`Entorno: ${entornoLabel} (Azure)`)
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
    expect(noEncajaRich.text).toContain('Score previo: 30/100 | Motivo: menos_20_empleados')
    expect(noEncajaRich.text).toContain(`• Entorno: ${entornoLabel}`)
    expect(noEncajaRich.replyTo).toBe('lucia@micro.es')
  })

  it('covers parseQuizSubmit and parseNoEncajaSubmit branches', () => {
    expect(parseQuizSubmit(null)).toBeNull()
    expect(parseQuizSubmit([])).toBeNull()
    expect(parseQuizSubmit('x')).toBeNull()
    expect(parseQuizSubmit({ nombre: '  ', email: 'ana@acme.es' })).toBeNull()
    expect(parseQuizSubmit({ nombre: 'Ana', email: 'ana@acme' })).toBeNull()
    expect(parseQuizSubmit({ nombre: 'Ana' })).toBeNull()

    const full = parseQuizSubmit({
      nombre: '  Ana  ',
      email: ' ana@acme.es ',
      empresa: 123,
      rol: 'yo',
      score: 100,
      encaja: 'yes',
      answers: { entorno: ' m365 ', ignorada: 5 },
      tags: [' encaja ', 5],
      locale: ' en ',
      utm_source: ' meta ',
      event_source_url: ' https://example.com ',
    })
    expect(full).toMatchObject({
      nombre: 'Ana',
      email: 'ana@acme.es',
      empresa: '',
      encaja: true,
      locale: 'en',
      utmSource: 'meta',
      eventSourceUrl: 'https://example.com',
    })
    expect(full!.answers).toEqual({ entorno: 'm365' })
    expect(full!.tags).toEqual(['encaja'])
    expect(parseQuizSubmit({ nombre: 'Ana', email: 'ana@acme.es', score: 101 })).toBeNull()
    expect(parseQuizSubmit({ nombre: 'Ana', email: 'ana@acme.es', score: -1 })).toBeNull()
    expect(
      parseQuizSubmit({ nombre: 'Ana', email: 'ana@acme.es', answers: ['bad'], tags: 'bad' })
    ).toMatchObject({ answers: {}, tags: [] })

    expect(parseNoEncajaSubmit(null)).toBeNull()
    expect(parseNoEncajaSubmit({ nombre: 'Ana', email: 'ana@acme.es', mensaje: '  ' })).toBeNull()
    expect(
      parseNoEncajaSubmit({ nombre: ' Lucía ', email: ' lucia@micro.es ', mensaje: ' Hola ' })
    ).toMatchObject({ nombre: 'Lucía', email: 'lucia@micro.es', mensaje: 'Hola' })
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
    const payload = buildQuizWebhookPayload({
      answers: { entorno: 'm365' } as never,
      rol: 'yo' as const,
      evaluation,
      contact: { nombre: 'Ana', empresa: 'Acme', email: 'ana@acme.es', telefono: '+34' },
      attribution: { ...EMPTY_ATTR, utm_source: 'meta', fbclid: 'click' },
      metaCookies: { fbp: 'fbp', fbc: 'fbc' },
      eventSourceUrl: 'https://example.com/quiz',
      locale: 'en' as const,
    })
    expect(payload).toMatchObject({
      score: 95,
      encaja: true,
      nombre: 'Ana',
      utm_source: 'meta',
      fbp: 'fbp',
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
        attribution: EMPTY_ATTR,
        metaCookies: { fbp: 'fbp', fbc: 'fbc' },
        eventSourceUrl: 'https://example.com/no',
      })
    ).toMatchObject({ nombre: 'Lucía', entorno_otro: 'Azure' })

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
    expect(fetchOk.mock.calls[0][1].headers).toEqual({ 'Content-Type': 'application/json' })
    vi.stubGlobal('AbortSignal', undefined)
    const fetchNoSignal = vi.fn().mockResolvedValue({ ok: true })
    await postWebhook('https://hook.example', { a: 1 }, { fetchImpl: fetchNoSignal })
    expect(fetchNoSignal.mock.calls[0][1]).not.toHaveProperty('signal')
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

  it('covers resend config, headers, status-only logging and reply_to omission', async () => {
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
    await sendResendEmail(baseEmail, config, { to: 'dest@example.com', fetchImpl: fetchDouble })
    const [url, init] = fetchDouble.mock.calls[0]
    expect(url).toBe('https://api.resend.com/emails')
    expect(init.headers).toEqual({
      Authorization: 'Bearer re_test_key',
      'Content-Type': 'application/json',
    })
    await sendResendEmail({ ...baseEmail, replyTo: 'reply@rexi-ai.com' }, config, {
      to: 'dest@example.com',
      fetchImpl: fetchDouble,
      idempotencyKey: 'K',
    })
    expect(JSON.parse(fetchDouble.mock.calls[1][1].body).reply_to).toBe('reply@rexi-ai.com')
    expect(fetchDouble.mock.calls[1][1].headers['Idempotency-Key']).toBe('K')

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const fetchNoText = vi.fn().mockResolvedValue({ ok: false, status: 503 })
    await expect(
      sendResendEmail(baseEmail, config, { to: 'x@y.z', fetchImpl: fetchNoText })
    ).resolves.toBe(false)
    expect(String(errorSpy.mock.calls[0][0])).toBe('[quiz-email] Resend HTTP 503')
    const fetchReject = vi.fn().mockRejectedValue(new Error('down'))
    await expect(
      sendResendEmail(baseEmail, config, { to: 'x@y.z', fetchImpl: fetchReject })
    ).resolves.toBe(false)
  })
})
