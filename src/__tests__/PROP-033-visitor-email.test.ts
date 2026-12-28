import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'

import { buildMakePayload } from '../../api/_lib/quiz/makeWebhook'
import { parseQuizSubmit, type QuizSubmitPayload } from '../../api/_lib/quiz/parseQuizSubmit'
import { buildVisitorDiagnosticEmail } from '../../api/_lib/quiz/visitorDiagnosticEmail'

const SAFE_CHARS = fc.constantFrom(
  'a',
  'Z',
  ' ',
  '<',
  '>',
  '"',
  "'",
  '&',
  '\n',
  '\r',
  'ñ',
  'é',
  '1',
  '.'
)
const safeText = fc.string({ maxLength: 40, unit: SAFE_CHARS })
const safeInt = fc.integer({ min: 0, max: 100000 })

const leadArb: fc.Arbitrary<QuizSubmitPayload> = fc.record({
  nombre: safeText,
  empresa: safeText,
  email: fc.constantFrom('ana@acme.es', 'daniel@example.com'),
  telefono: safeText,
  rol: fc.constantFrom('yo', 'compartido', 'influyo', 'solo_informo'),
  score: fc.integer({ min: 0, max: 100 }),
  encaja: fc.boolean(),
  nivel: fc.constantFrom('critico', 'alto', 'medio', 'no_encaja', ''),
  horasAnuales: safeInt,
  diasLaborablesAnuales: safeInt,
  costeOportunidad: safeInt,
  disqualifyReason: fc.constantFrom('', 'menos_20_empleados', 'entorno_sin_especificar'),
  entornoOtro: safeText,
  answers: fc.constant({}),
  tags: fc.array(fc.constantFrom('encaja', 'nivel_critico'), { maxLength: 3 }),
  locale: fc.constantFrom('es', 'en'),
  utmSource: safeText,
  utmMedium: safeText,
  utmCampaign: safeText,
  fbclid: safeText,
  fbp: safeText,
  fbc: safeText,
  eventSourceUrl: safeText,
})

function hasControlChar(value: string): boolean {
  return Array.from(value).some((ch) => {
    const code = ch.charCodeAt(0)
    return code <= 31 || code === 127
  })
}

describe('PROP 033 visitor diagnostic email invariants', () => {
  it('is deterministic and never leaks undefined/NaN or em-dashes', () => {
    fc.assert(
      fc.property(leadArb, (lead) => {
        const first = buildVisitorDiagnosticEmail(lead)
        const second = buildVisitorDiagnosticEmail(lead)
        expect(second).toEqual(first)
        expect(hasControlChar(first.subject)).toBe(false)
        expect(first.html).not.toContain('undefined')
        expect(first.html).not.toContain('NaN')
        expect(first.text).not.toContain('undefined')
        expect(first.text).not.toContain('NaN')
        expect(first.html).not.toContain('—')
        expect(first.text).not.toContain('—')
      }),
      { numRuns: 60 }
    )
  })

  it('escapes user markup in HTML while leaving no raw script tag', () => {
    fc.assert(
      fc.property(leadArb, (lead) => {
        const email = buildVisitorDiagnosticEmail({ ...lead, nombre: `x<script>alert(1)</script>` })
        expect(email.html).not.toContain('<script>alert(1)</script>')
        expect(email.html).toContain('&lt;script&gt;')
      }),
      { numRuns: 40 }
    )
  })

  it('Make payload always carries every key with a defined non-null value', () => {
    const keys = [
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
    fc.assert(
      fc.property(leadArb, (lead) => {
        const payload = buildMakePayload(lead)
        for (const key of keys) {
          expect(payload[key]).not.toBeUndefined()
          expect(payload[key]).not.toBeNull()
        }
        expect(payload.locale).toMatch(/^(es|en)$/)
      }),
      { numRuns: 60 }
    )
  })

  it('parseQuizSubmit accepts only es/en locales and defaults to es otherwise', () => {
    fc.assert(
      fc.property(safeText, (locale) => {
        const lead = parseQuizSubmit({
          nombre: 'Ana',
          email: 'ana@acme.es',
          score: 50,
          locale,
        })
        expect(lead).not.toBeNull()
        expect(lead!.locale).toBe(locale.trim() === 'en' ? 'en' : 'es')
      }),
      { numRuns: 60 }
    )
  })
})
