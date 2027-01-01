import * as fc from 'fast-check'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { saveCookieConsent } from '../domain/cookieConsent'
import type { FunnelAnswers } from '../funnel/quizQuestions'
import { buildDiagnosticPoints } from '../funnel/resultadoInsights'
import { initResultadoPage } from '../funnel/resultadoPage'

import {
  bodyText,
  fbqEvents,
  hiddenById,
  loadHtmlBody,
  mockCal,
  resetFunnelGlobals,
  seedFunnelResult,
  setWindowLocation,
} from './funnelTestKit'

const RAW_KEYS = [
  'sin_controles',
  'uso_informal',
  'politica_papel',
  'exigencia_normativa',
  'contratos_sensibles',
  'cuanto-antes',
  '3-meses',
  'este-ano',
] as const

function assertCleanPoint(point: { label: string; detail: string }): void {
  const combined = `${point.label} ${point.detail}`
  expect(point.label.trim().length).toBeGreaterThan(0)
  expect(point.detail.trim().length).toBeGreaterThan(0)
  expect(combined).not.toMatch(/precio/i)
  expect(combined).not.toContain('Las 4 áreas')
  expect(combined).not.toMatch(/horas manuales/i)
  for (const rawKey of RAW_KEYS) {
    expect(combined).not.toContain(rawKey)
  }
}

function setupResultado() {
  setWindowLocation('https://www.rexi-ai.com/resultado')
  loadHtmlBody('resultado.html')
  const fbq = vi.fn()
  ;(window as unknown as { fbq?: unknown }).fbq = fbq
  mockCal()
  initResultadoPage({
    navigate: vi.fn(),
    fetchImpl: vi.fn().mockResolvedValue({ ok: true, status: 202 }) as unknown as typeof fetch,
  })
  return { fbq }
}

describe('AC-038-03: Render 2-3 concrete diagnostic points on /resultado qualified screen', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    resetFunnelGlobals()
    saveCookieConsent('accepted')
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    resetFunnelGlobals()
  })

  it('AC-038-08 — Qualified /resultado displays 3 tailored diagnostic points before the Cal.com embed', () => {
    seedFunnelResult({
      answers: {
        entorno: 'm365',
        ia_confidencial: 'sin_controles',
        normativa_brechas: 'exigencia_normativa',
        empleados: '50_150',
        urgencia: '3-meses',
      },
    })
    setupResultado()

    const resumen = document.getElementById('resultado-resumen') as HTMLElement
    const agenda = document.getElementById('agenda') as HTMLElement
    const agendaCard = agenda.closest('section') as HTMLElement
    const qualified = document.getElementById('qualified-screen') as HTMLElement

    expect(resumen).not.toBeNull()
    expect(resumen.hidden).toBe(false)
    expect(qualified.contains(resumen)).toBe(true)
    expect(resumen.compareDocumentPosition(agendaCard)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)

    const items = Array.from(document.querySelectorAll('#resultado-puntos li'))
    expect(items).toHaveLength(3)
    expect(resumen.querySelectorAll('button, a, input')).toHaveLength(0)

    const fullText = items.map((li) => li.textContent ?? '').join(' ')
    expect(fullText).toContain('Microsoft 365')
    expect(fullText).toMatch(/sin bloqueo|IA pública/i)
    expect(fullText).toMatch(/normativa/i)
    expect(fullText).toContain('2–3 meses')
  })

  it('AC-038-09 — Diagnostic points adapt deterministically across qualified answer variants', () => {
    const entornos = ['m365', 'mixto', 'google'] as const
    const controles = ['sin_controles', 'uso_informal', 'politica_papel', 'controlado'] as const
    const motivos = ['exigencia_normativa', 'contratos_sensibles', 'preventivo', 'ninguna'] as const
    const urgencias = ['cuanto-antes', '3-meses', 'este-ano', 'mirando'] as const

    const combos = entornos.flatMap((entorno) =>
      controles.flatMap((ia) =>
        motivos.flatMap((motivo) =>
          urgencias.map((urgencia) => ({ entorno, ia, motivo, urgencia }))
        )
      )
    )

    const entornoTexts = new Set<string>()
    const controlTexts = new Set<string>()
    const motivoTexts = new Set<string>()

    for (const combo of combos) {
      const points = buildDiagnosticPoints({
        entorno: combo.entorno,
        ia_confidencial: combo.ia,
        normativa_brechas: combo.motivo,
        empleados: '50_150',
        urgencia: combo.urgencia,
      })
      expect(points).toHaveLength(3)
      expect(points.map((p) => p.id)).toEqual(['entorno', 'control', 'motivo'])
      entornoTexts.add(points[0].detail)
      controlTexts.add(points[1].detail)
      motivoTexts.add(points[2].detail)
      points.forEach(assertCleanPoint)
    }

    expect(entornoTexts.size).toBe(entornos.length)
    expect(controlTexts.size).toBe(controles.length)
    expect(motivoTexts.size).toBe(motivos.length * urgencias.length)
  })

  it('AC-038-10 — Partial or missing answers degrade gracefully without empty cards', () => {
    seedFunnelResult({
      answers: {
        entorno: 'google',
        ia_confidencial: 'politica_papel',
        normativa_brechas: '',
        empleados: '50_150',
        urgencia: '',
      },
    })
    setupResultado()

    expect(hiddenById('resultado-resumen')).toBe(false)
    expect(document.querySelectorAll('#resultado-puntos li')).toHaveLength(2)

    resetFunnelGlobals()
    saveCookieConsent('accepted')
    seedFunnelResult({
      answers: {} as FunnelAnswers,
    })
    setupResultado()

    expect(document.querySelectorAll('#resultado-puntos li')).toHaveLength(0)
    expect(hiddenById('resultado-resumen')).toBe(true)

    expect(buildDiagnosticPoints(undefined)).toEqual([])
  })

  it('AC-038-11 — Event flow and qualified/no-encaja screen invariants remain untouched', () => {
    seedFunnelResult({ conFecha: true })
    const { fbq } = setupResultado()

    const names = fbqEvents(fbq)
      .map((call) => call[1])
      .filter((name): name is string => typeof name === 'string' && name !== 'PageView')
    expect(names).toEqual(['VeAgenda', 'VeCalendario'])

    const qualified = document.getElementById('qualified-screen')
    expect(qualified?.querySelector('video')).toBeNull()
    expect(qualified?.querySelector('table')).toBeNull()
    const text = bodyText()
    expect(text).not.toMatch(/precio/i)
    expect(text).not.toContain('Las 4 áreas')

    resetFunnelGlobals()
    saveCookieConsent('accepted')
    seedFunnelResult({ encaja: false, conFecha: false, score: 35, nivel: 'no_encaja' })
    setupResultado()
    expect(hiddenById('no-encaja-screen')).toBe(false)
    expect(hiddenById('qualified-screen')).toBe(true)
  })

  it('buildDiagnosticPoints handles single-clause motivo or urgencia independently', () => {
    const onlyMotivo = buildDiagnosticPoints({
      entorno: 'otro',
      ia_confidencial: '',
      normativa_brechas: 'contratos_sensibles',
      empleados: '50_150',
      urgencia: '',
    })
    expect(onlyMotivo).toHaveLength(1)
    expect(onlyMotivo[0].id).toBe('motivo')

    const onlyUrgencia = buildDiagnosticPoints({
      entorno: '',
      ia_confidencial: '',
      normativa_brechas: '',
      empleados: '50_150',
      urgencia: 'cuanto-antes',
    })
    expect(onlyUrgencia).toHaveLength(1)
    expect(onlyUrgencia[0].id).toBe('motivo')
    expect(onlyUrgencia[0].detail).toContain('30 días')
  })

  it('property: buildDiagnosticPoints never throws, returns <= 3 unique-id points, and never leaks forbidden copy', () => {
    const arbAnswers = fc.record({
      entorno: fc.string(),
      ia_confidencial: fc.string(),
      normativa_brechas: fc.string(),
      empleados: fc.string(),
      urgencia: fc.string(),
    })

    fc.assert(
      fc.property(arbAnswers, (answers) => {
        const points = buildDiagnosticPoints(answers as FunnelAnswers)
        expect(points.length).toBeLessThanOrEqual(3)
        expect(new Set(points.map((p) => p.id)).size).toBe(points.length)
        for (const p of points) {
          expect(p.label.length).toBeGreaterThan(0)
          expect(p.detail.length).toBeGreaterThan(0)
          expect(`${p.label} ${p.detail}`).not.toMatch(/precio|las 4 áreas|horas manuales/i)
        }
      })
    )
  })
})
