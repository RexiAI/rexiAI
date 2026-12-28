import { afterEach, describe, expect, it, vi } from 'vitest'

import { parseQuizSubmit, type QuizSubmitPayload } from '../../api/_lib/quiz/parseQuizSubmit'
import { buildQuizOperatorEmail } from '../../api/_lib/quiz/quizEmailBody'
import { readResendConfig, sendResendEmail } from '../../api/_lib/quiz/resendEmail'
import { buildVisitorDiagnosticEmail } from '../../api/_lib/quiz/visitorDiagnosticEmail'

function makeLead(): QuizSubmitPayload {
  const lead = parseQuizSubmit({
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
    locale: 'es',
  })
  if (!lead) {
    throw new Error('fixture lead is invalid')
  }
  return lead
}

describe('AC-033 Task 5 — Resend delivery for both emails', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('AC-033-24: operator notice payload is unchanged', async () => {
    process.env.RESEND_API_KEY = 're_test_key'
    process.env.RESEND_FROM = 'RexiAI <info@rexi-ai.com>'
    process.env.OPERATOR_EMAIL = 'ops@rexi-ai.com'
    const lead = makeLead()
    const fetchDouble = vi.fn().mockResolvedValue({ ok: true, status: 200 })
    const config = readResendConfig()!

    await sendResendEmail(buildQuizOperatorEmail(lead), config, {
      to: config.to,
      fetchImpl: fetchDouble as unknown as typeof fetch,
    })

    const sent = JSON.parse(fetchDouble.mock.calls[0][1].body)
    expect(sent.to).toEqual(['ops@rexi-ai.com'])
    expect(sent.subject).toMatch(/^\[RexiAI Quiz\]/)
    expect(sent.html).toContain('<p>Nuevo lead de diagnóstico RexiAI (CRITICO)</p>')
    expect(sent.reply_to).toBe('ana@acme.es')
  })

  it('AC-033-25: visitor diagnostic is sent via Resend to the visitor', async () => {
    process.env.RESEND_API_KEY = 're_test_key'
    process.env.RESEND_FROM = 'RexiAI <info@rexi-ai.com>'
    process.env.OPERATOR_EMAIL = 'ops@rexi-ai.com'
    delete process.env.VITE_LEGAL_EMAIL
    const lead = makeLead()
    const fetchDouble = vi.fn().mockResolvedValue({ ok: true, status: 200 })
    const config = readResendConfig()!

    await sendResendEmail(buildVisitorDiagnosticEmail(lead), config, {
      to: lead.email,
      fetchImpl: fetchDouble as unknown as typeof fetch,
    })

    const sent = JSON.parse(fetchDouble.mock.calls[0][1].body)
    expect(sent.to).toEqual(['ana@acme.es'])
    expect(sent.reply_to).toBe('info@rexi-ai.com')
    expect(sent.reply_to).not.toBe('ana@acme.es')
    expect(sent.from).toBe('RexiAI <info@rexi-ai.com>')
  })

  it('AC-033-26: Resend config resolves env fallbacks and keeps error logs bounded', async () => {
    delete process.env.RESEND_FROM
    delete process.env.OPERATOR_EMAIL
    process.env.RESEND_API_KEY = 're_test_key'
    process.env.EMAIL_FROM = 'RexiAI <fallback@rexi-ai.com>'
    process.env.EMAIL_TO = 'ops-fallback@rexi-ai.com'
    process.env.VITE_LEGAL_EMAIL = 'legal@rexi-ai.com'
    process.env.MAKE_QUIZ_WEBHOOK_URL = 'https://hook.make.example/quiz'

    const config = readResendConfig()!
    expect(config.from).toBe('RexiAI <fallback@rexi-ai.com>')
    expect(config.to).toBe('ops-fallback@rexi-ai.com')
    expect(config.companyReplyTo).toBe('legal@rexi-ai.com')

    delete process.env.VITE_LEGAL_EMAIL
    expect(readResendConfig()!.companyReplyTo).toBe('info@rexi-ai.com')

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const longDetail = `${'x'.repeat(400)}TAIL_SHOULD_NOT_APPEAR`
    const fetchDouble = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: vi.fn().mockResolvedValue(longDetail),
    })
    const lead = makeLead()

    const sent = await sendResendEmail(buildVisitorDiagnosticEmail(lead), config, {
      to: lead.email,
      fetchImpl: fetchDouble as unknown as typeof fetch,
    })

    expect(sent).toBe(false)
    expect(errorSpy).toHaveBeenCalledTimes(1)
    const logged = String(errorSpy.mock.calls[0][0])
    expect(logged).toMatch(/^\[quiz-email\] Resend HTTP 500: /)
    expect(logged.length).toBeLessThan(341)
    expect(logged).not.toContain('TAIL_SHOULD_NOT_APPEAR')
    expect(logged).not.toContain('re_test_key')
    expect(logged).not.toContain('https://hook.make.example/quiz')
    expect(logged).not.toContain('ana@acme.es')
  })
})
