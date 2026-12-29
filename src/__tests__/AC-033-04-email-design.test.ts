import { describe, expect, it } from 'vitest'

import { parseQuizSubmit, type QuizSubmitPayload } from '../../api/_lib/quiz/parseQuizSubmit'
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

function makeLead(overrides: Record<string, unknown> = {}): QuizSubmitPayload {
  const lead = parseQuizSubmit({ ...BASE_BODY, ...overrides })
  if (!lead) {
    throw new Error('fixture lead is invalid')
  }
  return lead
}

describe('AC-033 Task 4 — Visitor diagnostic email HTML/text layout and design', () => {
  it('AC-033-17: dark and gold editorial shell', () => {
    const { html } = buildVisitorDiagnosticEmail(makeLead())

    expect(html).toContain('#080A0F')
    expect(html).toContain('#121826')
    expect(html).toMatch(/max-width: ?6[0-4]0px/)
    expect(html).toContain('#C8A96A')
    expect(html).toContain('#F5F1E8')
    expect(html).toContain('#A7B0C3')
    expect(html).toMatch(/border-radius: ?\d+px/)
    expect(html).not.toContain('#FFFFFF')
    expect(html).toContain('<table')
  })

  it('AC-033-18: header shows absolute public logo URL plus readable text brand', () => {
    const { html } = buildVisitorDiagnosticEmail(makeLead())

    expect(html).toMatch(
      /<img[^>]+src="https:\/\/www\.rexi-ai\.com\/logo\.png"[^>]+alt="[^"]+"[^>]*>/
    )
    const withoutImage = html.replace(/<img[^>]*>/g, '')
    expect(withoutImage).toContain('RexiAI')
    const imageSrcs = [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1])
    expect(imageSrcs).toEqual(['https://www.rexi-ai.com/logo.png'])
    expect(html).not.toMatch(/<img[^>]+src="(?!https:\/\/)/)
  })

  it('AC-033-19: opening block uses eyebrow, serif headline with first name and estimate disclaimer', () => {
    const { html } = buildVisitorDiagnosticEmail(makeLead())

    expect(html).toContain('TU DIAGNÓSTICO')
    expect(html).toMatch(/<h1[^>]*font-family:Georgia[^>]*>[^<]*Daniel/)
    expect(html).toMatch(/diagnóstico/i)
    expect(html).toMatch(/estimación/i)
    expect(html).toMatch(/no una auditoría/i)
  })

  it('AC-033-20: highlight box shows exposure index and risk level, not cost or hours', () => {
    const { html } = buildVisitorDiagnosticEmail(makeLead())

    expect(html).toContain('#1B2333')
    expect(html).toContain('ÍNDICE DE EXPOSICIÓN')
    expect(html).toContain('95/100')
    expect(html).toMatch(/<strong>Riesgo crítico<\/strong>/)
    expect(html).not.toMatch(/€|COSTE DE OPORTUNIDAD|Horas manuales|Días laborables/)
    expect(html.match(/#1B2333/g)).toHaveLength(1)
  })

  it('AC-033-21: summary rows show level, score and localized indicators', () => {
    const es = buildVisitorDiagnosticEmail(makeLead()).html
    expect(es).toContain('Nivel')
    expect(es).toContain('Riesgo crítico')
    expect(es).toContain('95/100')
    for (const indicator of ['ÍNDICE DE EXPOSICIÓN', 'Puntuación']) {
      expect(es).toContain(indicator)
    }
    expect(es).toContain('exposición crítica')
    expect(es).not.toMatch(/COSTE DE OPORTUNIDAD|Horas manuales|Días laborables/)

    const en = buildVisitorDiagnosticEmail(makeLead({ locale: 'en' })).html
    expect(en).toContain('Level')
    expect(en).toContain('Critical risk')
    for (const indicator of ['EXPOSURE INDEX', 'Score']) {
      expect(en).toContain(indicator)
    }
    expect(en).toContain('critical exposure')
    expect(en).not.toMatch(/ANNUAL OPPORTUNITY COST|Manual hours|Equivalent working days/)

    const notQualified = buildVisitorDiagnosticEmail(
      makeLead({ encaja: false, nivel: 'no_encaja', score: 0 })
    ).html
    expect(notQualified).toContain('prioridad DLP parece baja')
  })

  it('AC-033-22: footer explains the email and links rexi-ai.com and privacy policy', () => {
    const { html } = buildVisitorDiagnosticEmail(makeLead())

    expect(html).toMatch(/Recibes este correo/)
    expect(html).toContain('href="https://www.rexi-ai.com"')
    expect(html).toContain('href="https://www.rexi-ai.com/privacy"')
    expect(html).not.toMatch(/email automático del sistema|system email/i)
  })

  it('AC-033-23: email compatibility, preheader, text version and determinism', () => {
    const lead = makeLead()
    const first = buildVisitorDiagnosticEmail(lead)
    const second = buildVisitorDiagnosticEmail(lead)

    expect(first.html).toContain('<table')
    expect(first.html).toContain('style="')
    expect(first.html).toContain('<style>')
    expect(first.html).not.toContain('<script')
    expect(first.html).not.toContain('@font-face')
    expect(first.html).not.toMatch(/<link[^>]+stylesheet/i)
    expect(first.html).toContain('color-scheme')
    expect(first.html).toContain('supported-color-schemes')
    expect(first.preheader).toBeTruthy()
    expect(first.html).toContain(first.preheader!)
    expect(first.html).toMatch(/display: ?none[^>]*>/)
    expect(first.text.length).toBeGreaterThan(0)
    for (const detail of ['95/100', 'Riesgo crítico', 'ÍNDICE DE EXPOSICIÓN']) {
      expect(first.text).toContain(detail)
    }
    expect(first.text).not.toMatch(/€|COSTE DE OPORTUNIDAD|Horas manuales/)
    expect(first.html).not.toContain('—')
    expect(first.text).not.toContain('—')
    expect(second.subject).toBe(first.subject)
    expect(second.text).toBe(first.text)
    expect(second.html).toBe(first.html)
  })
})
