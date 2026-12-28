import { afterEach, describe, expect, it, vi } from 'vitest'

import { parseQuizSubmit, type QuizSubmitPayload } from '../../api/_lib/quiz/parseQuizSubmit'
import { readResendConfig, sendResendEmail } from '../../api/_lib/quiz/resendEmail'
import { buildVisitorDiagnosticEmail } from '../../api/_lib/quiz/visitorDiagnosticEmail'
import { RESULT_QUALIFIED_COPY } from '../i18n/resultCopy'
import { RESULT_NOT_QUALIFIED_COPY } from '../i18n/resultNotQualifiedCopy'

const BASE_BODY = {
  nombre: 'Daniel Pérez',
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

const VISITOR_LABELS = {
  es: { score: 'Puntuación' },
  en: { score: 'Score' },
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

  it('AC-033-11: qualified visitor email renders real personalized metrics in Spanish', () => {
    const email = buildVisitorDiagnosticEmail(makeLead())
    expect(email.subject).toMatch(/RexiAI|Daniel/)

    for (const body of [email.html, email.text]) {
      expect(body).toContain('Daniel')
      expect(body).toContain('95')
      expect(body).toContain('28.800 €')
      expect(body).toContain('576')
      expect(body).toContain('72')
      expect(body).toContain('Riesgo crítico')
      expect(body).toContain('COSTE DE OPORTUNIDAD ANUAL')
    }
    expect(email.text).toMatch(/estimación/i)
    expect(email.text).toMatch(/no una auditoría/i)
  })

  it('AC-033-12: English lead receives English email content', () => {
    const email = buildVisitorDiagnosticEmail(makeLead({ locale: 'en' }))

    expect(email.subject).toMatch(/Your RexiAI diagnostic/)
    for (const body of [email.html, email.text]) {
      expect(body).toContain('YOUR DIAGNOSTIC')
      expect(body).toContain('ANNUAL OPPORTUNITY COST')
      expect(body).toContain('not an audit')
      expect(body).not.toContain('TU DIAGNÓSTICO')
      expect(body).not.toContain('COSTE DE OPORTUNIDAD ANUAL')
    }
  })

  it('AC-033-13: non-qualified email is honest and non-commercial', () => {
    const lead = makeLead({ encaja: false, nivel: 'no_encaja', coste_oportunidad: 0 })
    const email = buildVisitorDiagnosticEmail(lead)
    const bodies = `${email.html}\n${email.text}`

    expect(bodies).toContain(
      'En este momento tu prioridad DLP parece baja para una auditoría completa'
    )
    expect(bodies).not.toMatch(
      /Cal\.com|Reserva tu sesión|Book your diagnostic|tiene una sesión gratuita/i
    )
    expect(bodies).toContain('0 €')
    expect(bodies).not.toMatch(/[1-9]\d*(?:\.\d+)?\s*€/)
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
      costeOportunidad: 0,
      horasAnuales: 0,
      diasLaborablesAnuales: 0,
    }
    const esEmail = buildVisitorDiagnosticEmail(emptyLead)
    for (const body of [esEmail.html, esEmail.text]) {
      expect(body).not.toMatch(/undefined|NaN|null/)
      expect(body).toContain('Hola')
      expect(body).toContain('0 €')
      expect(body).toContain('Nivel no disponible')
    }

    const enEmail = buildVisitorDiagnosticEmail({ ...emptyLead, locale: 'en' })
    for (const body of [enEmail.html, enEmail.text]) {
      expect(body).not.toMatch(/undefined|NaN|null/)
      expect(body).toContain('Hello')
      expect(body).toContain('Unknown level')
    }
  })

  it('mirrors /result and not-qualified copy for every locale, level and branch', () => {
    for (const locale of ['es', 'en'] as const) {
      const qualified = RESULT_QUALIFIED_COPY[locale]
      const notQualified = RESULT_NOT_QUALIFIED_COPY[locale]
      const base = makeLead({ locale })

      const critical = buildVisitorDiagnosticEmail(base)
      expect(critical.subject).toContain(VISITOR_SUBJECT_PREFIX[locale])
      expect(critical.html).toContain(qualified.badgeCritical(95).split(' · ')[0])
      expect(critical.text).toContain(qualified.verdictCritical('Daniel Pérez'))
      expect(critical.preheader!.toLowerCase()).toContain(
        VISITOR_SUBJECT_PREFIX[locale].toLowerCase()
      )
      expect(critical.html).toContain(critical.preheader!)
      expect(critical.html).toContain(VISITOR_FOOTER[locale].why)
      expect(critical.html).toContain(VISITOR_FOOTER[locale].privacy)

      const high = buildVisitorDiagnosticEmail(
        makeLead({ locale, score: 70, encaja: true, nivel: 'alto' })
      )
      expect(high.html).toContain(qualified.badgeHigh(70).split(' · ')[0])
      expect(high.text).toContain(qualified.verdictHigh('Daniel Pérez'))

      const medium = buildVisitorDiagnosticEmail(
        makeLead({ locale, score: 50, encaja: true, nivel: 'medio' })
      )
      expect(medium.html).toContain(qualified.badgeMedium(50).split(' · ')[0])
      expect(medium.text).toContain(qualified.verdictMedium('Daniel Pérez'))
      expect(medium.html).toContain(VISITOR_LABELS[locale].score)

      const noEncaja = buildVisitorDiagnosticEmail(
        makeLead({ locale, encaja: false, nivel: 'no_encaja', score: 0, coste_oportunidad: 0 })
      )
      expect(noEncaja.text).toContain(notQualified.badge.split(' · ')[1])
      expect(noEncaja.html).toContain(notQualified.reasons.default.heading)

      const small = buildVisitorDiagnosticEmail(
        makeLead({
          locale,
          encaja: false,
          nivel: 'no_encaja',
          score: 0,
          coste_oportunidad: 0,
          disqualify_reason: 'menos_20_empleados',
        })
      )
      expect(small.text).toContain(notQualified.reasons.menos_20_empleados.heading)
      expect(small.text).toContain(notQualified.reasons.menos_20_empleados.body)

      const otherEnv = buildVisitorDiagnosticEmail(
        makeLead({
          locale,
          encaja: false,
          nivel: 'no_encaja',
          score: 0,
          coste_oportunidad: 0,
          disqualify_reason: 'entorno_sin_especificar',
        })
      )
      expect(otherEnv.text).toContain(notQualified.reasons.entorno_sin_especificar.heading)
      expect(otherEnv.text).toContain(notQualified.reasons.entorno_sin_especificar.body)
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
