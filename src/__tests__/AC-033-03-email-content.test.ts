import { afterEach, describe, expect, it, vi } from 'vitest'

import { parseQuizSubmit, type QuizSubmitPayload } from '../../api/_lib/quiz/parseQuizSubmit'
import { readResendConfig, sendResendEmail } from '../../api/_lib/quiz/resendEmail'
import { VISITOR_COPY } from '../../api/_lib/quiz/visitorDiagnosticCopy'
import { buildVisitorDiagnosticEmail } from '../../api/_lib/quiz/visitorDiagnosticEmail'

const BASE_BODY = {
  nombre: 'Daniel Pérez',
  empresa: 'Acme SL',
  email: 'ana@acme.es',
  telefono: '+34 600 123 456',
  score: 95,
  encaja: true,
  nivel: 'critico',
  answers: {
    entorno: 'm365',
    ia_confidencial: 'sin_controles',
    normativa_brechas: 'exigencia_normativa',
    empleados: '50_150',
    urgencia: 'cuanto-antes',
  },
  locale: 'es',
}

const VISITOR_SUBJECT_PREFIX = {
  es: 'Tu diagnóstico RexiAI',
  en: 'Your RexiAI diagnostic',
} as const

const VISITOR_FOOTER = {
  es: { why: 'Recibes este correo', privacy: 'Política de privacidad' },
  en: { why: 'You received this email', privacy: 'Privacy policy' },
} as const

function makeLead(overrides: Record<string, unknown> = {}): QuizSubmitPayload {
  const lead = parseQuizSubmit({ ...BASE_BODY, ...overrides })
  if (!lead) {
    throw new Error('fixture lead is invalid')
  }
  return lead
}

describe('AC-033 Task 3 — Visitor diagnostic email content', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('AC-033-10: visitor email targets the lead with company sender and company reply-to', async () => {
    delete process.env.VITE_LEGAL_EMAIL
    const lead = makeLead()
    const email = buildVisitorDiagnosticEmail(lead)
    expect(email.replyTo).toBe('info@rexi-ai.com')
    expect(email.replyTo).not.toBe('ana@acme.es')

    process.env.VITE_LEGAL_EMAIL = 'privacidad@rexi-ai.com'
    const overridden = buildVisitorDiagnosticEmail(lead)
    expect(overridden.replyTo).toBe('privacidad@rexi-ai.com')

    process.env.RESEND_API_KEY = 're_test_key'
    process.env.RESEND_FROM = 'RexiAI <info@rexi-ai.com>'
    process.env.OPERATOR_EMAIL = 'info@rexi-ai.com'
    const config = readResendConfig()
    expect(config).not.toBeNull()
    const fetchDouble = vi.fn().mockResolvedValue({ ok: true, status: 200 })
    await sendResendEmail(overridden, config!, {
      to: lead.email,
      fetchImpl: fetchDouble as unknown as typeof fetch,
    })
    const sent = JSON.parse(fetchDouble.mock.calls[0][1].body)
    expect(sent.to).toEqual(['ana@acme.es'])
    expect(sent.from).toBe('RexiAI <info@rexi-ai.com>')
  })

  it('AC-033-11: qualified visitor email renders exposure score and risk level in Spanish', () => {
    const email = buildVisitorDiagnosticEmail(makeLead())
    expect(email.subject).toMatch(/RexiAI|Daniel/)

    for (const body of [email.html, email.text]) {
      expect(body).toContain('Daniel')
      expect(body).toContain('95/100')
      expect(body).toContain('Riesgo crítico')
      expect(body).toContain('ÍNDICE DE EXPOSICIÓN')
      expect(body).not.toContain('COSTE DE OPORTUNIDAD')
      expect(body).not.toContain('Horas manuales perdidas')
      expect(body).not.toMatch(/€/)
    }
    expect(email.text).toMatch(/estimación/i)
    expect(email.text).toMatch(/no una auditoría/i)
  })

  it('AC-033-12: English lead receives English email content', () => {
    const email = buildVisitorDiagnosticEmail(makeLead({ locale: 'en' }))

    expect(email.subject).toMatch(/Your RexiAI diagnostic/)
    for (const body of [email.html, email.text]) {
      expect(body).toContain('YOUR DIAGNOSTIC')
      expect(body).toContain('EXPOSURE INDEX')
      expect(body).toContain('not an audit')
      expect(body).not.toContain('TU DIAGNÓSTICO')
      expect(body).not.toContain('ANNUAL OPPORTUNITY COST')
      expect(body).not.toMatch(/€/)
    }
  })

  it('AC-033-13: non-qualified email is honest and non-commercial', () => {
    const lead = makeLead({ encaja: false, nivel: 'no_encaja', score: 0 })
    const email = buildVisitorDiagnosticEmail(lead)
    const bodies = `${email.html}\n${email.text}`

    expect(bodies).toContain(
      'En este momento tu prioridad DLP parece baja para una auditoría completa'
    )
    expect(bodies).not.toMatch(
      /Cal\.com|Reserva tu sesión|Book your diagnostic|tiene una sesión gratuita/i
    )
    expect(bodies).not.toMatch(/€/)
  })

  it('AC-033-14: user-supplied values are escaped and the subject blocks header injection', () => {
    const lead = makeLead({
      nombre: 'Ana <script>alert(1)</script>\r\nBcc: evil@example.com',
    })
    const email = buildVisitorDiagnosticEmail(lead)

    expect(email.html).not.toContain('<script>alert(1)</script>')
    expect(email.html).toContain('&lt;script&gt;')
    expect(email.subject).not.toMatch(/[\r\n]/)
  })

  it('AC-033-15: missing optional values render readable fallbacks', () => {
    const base = makeLead()
    const emptyLead: QuizSubmitPayload = {
      ...base,
      nombre: '',
      empresa: '',
      nivel: '',
      score: 0,
    }
    const esEmail = buildVisitorDiagnosticEmail(emptyLead)
    for (const body of [esEmail.html, esEmail.text]) {
      expect(body).not.toMatch(/undefined|NaN|null/)
      expect(body).toContain('Hola')
      expect(body).toContain('0/100')
      expect(body).toContain('Nivel no disponible')
    }

    const enEmail = buildVisitorDiagnosticEmail({ ...emptyLead, locale: 'en' })
    for (const body of [enEmail.html, enEmail.text]) {
      expect(body).not.toMatch(/undefined|NaN|null/)
      expect(body).toContain('Hello')
      expect(body).toContain('Unknown level')
    }
  })

  it('mirrors qualified, non-qualified and Google-compatible copy for every locale', () => {
    for (const locale of ['es', 'en'] as const) {
      const copy = VISITOR_COPY[locale]
      const base = makeLead({ locale })

      const critical = buildVisitorDiagnosticEmail(base)
      expect(critical.subject).toContain(VISITOR_SUBJECT_PREFIX[locale])
      expect(critical.text).toContain('95/100')
      expect(critical.text).toContain(copy.levelLabels.critico)
      expect(critical.text).toContain(copy.qualified.critical('Daniel Pérez'))
      expect(critical.preheader!.toLowerCase()).toContain(
        VISITOR_SUBJECT_PREFIX[locale].toLowerCase()
      )
      expect(critical.html).toContain(critical.preheader!)
      expect(critical.html).toContain(VISITOR_FOOTER[locale].why)
      expect(critical.html).toContain(VISITOR_FOOTER[locale].privacy)

      const high = buildVisitorDiagnosticEmail(
        makeLead({ locale, score: 70, encaja: true, nivel: 'alto' })
      )
      expect(high.text).toContain(copy.levelLabels.alto)
      expect(high.text).toContain(copy.qualified.high('Daniel Pérez'))

      const medium = buildVisitorDiagnosticEmail(
        makeLead({ locale, score: 50, encaja: true, nivel: 'medio' })
      )
      expect(medium.text).toContain(copy.levelLabels.medio)
      expect(medium.text).toContain(copy.qualified.medium('Daniel Pérez'))
      expect(medium.html).toContain(copy.scoreLabel)

      const google = buildVisitorDiagnosticEmail(
        makeLead({
          locale,
          score: 86,
          encaja: true,
          nivel: 'critico',
          answers: { ...BASE_BODY.answers, entorno: 'google' },
        })
      )
      expect(google.text).toContain(copy.qualified.critical('Daniel Pérez'))
      expect(google.text).not.toContain('no estáis en Microsoft 365')

      const noEncaja = buildVisitorDiagnosticEmail(
        makeLead({ locale, encaja: false, nivel: 'no_encaja', score: 0 })
      )
      expect(noEncaja.text).toContain(copy.reasons.default.heading)
      expect(noEncaja.text).toContain(copy.reasons.default.body)

      const small = buildVisitorDiagnosticEmail(
        makeLead({
          locale,
          encaja: false,
          nivel: 'no_encaja',
          score: 0,
          disqualify_reason: 'menos_20_empleados',
        })
      )
      expect(small.text).toContain(copy.reasons.menos_20_empleados.heading)
      expect(small.text).toContain(copy.reasons.menos_20_empleados.body)

      const otherEnv = buildVisitorDiagnosticEmail(
        makeLead({
          locale,
          encaja: false,
          nivel: 'no_encaja',
          score: 0,
          disqualify_reason: 'entorno_no_soportado',
        })
      )
      expect(otherEnv.text).toContain(copy.reasons.entorno_no_soportado.heading)
      expect(otherEnv.text).toContain(copy.reasons.entorno_no_soportado.body)
    }
  })

  it('AC-033-16: visitor email excludes internal and tracking data', () => {
    const lead = makeLead({
      tags: ['encaja', 'nivel_critico'],
      disqualify_reason: 'menos_20_empleados',
      utm_source: 'meta',
      utm_campaign: 'dlp_q1',
      fbclid: 'fb.1.click',
      fbp: 'fb.1.1700000000.42',
      fbc: 'fb.1.1700000000.click123',
      event_source_url: 'https://www.rexi-ai.com/quiz?utm_source=meta',
    })
    const email = buildVisitorDiagnosticEmail(lead)
    const bodies = `${email.html}\n${email.text}`

    for (const forbidden of [
      'nivel_critico',
      'menos_20_empleados',
      'dlp_q1',
      'fb.1.click',
      'fb.1.1700000000',
      'utm_source=',
    ]) {
      expect(bodies).not.toContain(forbidden)
    }
    expect(bodies).not.toMatch(/token|api[_-]?key|secret/i)
  })
})
