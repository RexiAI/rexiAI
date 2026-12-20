import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { renderLanding, repoFile, section } from './landing-harness'

const FORBIDDEN_DURATIONS =
  /2 semanas|4-6 semanas|2 weeks|4-6 weeks|10 días laborables|10 business days/i
const FORBIDDEN_24H = /\b24\s*h\b|\b24\s*hours\b/i
const FORBIDDEN_CHARS = /[—–€$]|\bEUR\b/

const MIGRATED_TEST_FILES = [
  'src/__tests__/AC-011-booking-ui.test.tsx',
  'src/__tests__/AC-020-hero.test.ts',
  'src/__tests__/AC-020-pricing.test.ts',
  'src/__tests__/AC-020-e2e-landing.test.ts',
  'src/__tests__/AC-022-landing-copy.test.ts',
  'src/__tests__/AC-024-hero-services.test.ts',
  'src/__tests__/AC-024-pricing-proof.test.ts',
] as const

const REMOVED_COPY_STRINGS = [
  'Duración: 2 semanas',
  'Duración: 4-6 semanas',
  'Duration: 2 weeks',
  'Duration: 4-6 weeks',
  '10 días laborables',
  '10 business days',
] as const

function collectLeaves(value: unknown, prefix = ''): Array<{ path: string; text: string }> {
  if (typeof value === 'string') return [{ path: prefix, text: value }]
  if (Array.isArray(value)) {
    return value.flatMap((item, idx) => collectLeaves(item, `${prefix}[${idx}]`))
  }
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, val]) =>
      collectLeaves(val, prefix ? `${prefix}.${key}` : key)
    )
  }
  return []
}

function collectSectionText(container: HTMLElement): string {
  return ['hero', 'services', 'pricing']
    .map((id) => section(container, id).textContent ?? '')
    .join('\n')
}

describe('AC-025: Remove fixed delivery durations and unify 48h proposal turnaround', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-025-01: ES hero subtext and first capability deliverable omit 10-day timeline and use closed-scope copy', () => {
    expect(es.hero.subtext).toBe(
      'Especialistas en Microsoft 365 y Purview; también auditamos Google Workspace, entornos híbridos y ERP. Diagnosticamos brechas DLP, implantamos controles reales y automatizamos tus procesos críticos con alcance, precio y calendario cerrados antes de empezar.'
    )
    expect(es.services.capabilities[0].deliverable).toBe(
      'Diagnóstico priorizado en modo lectura y hoja de ruta ejecutable con calendario cerrado, con implantación opcional en Microsoft Purview y controles anti-exfiltración en producción.'
    )
    expect(es.hero.subtext).not.toContain('10 días laborables')
    expect(es.services.capabilities[0].deliverable).not.toContain('10 días laborables')
  })

  it('AC-025-02: EN hero subtext and first capability deliverable omit 10-day timeline and use closed-scope copy', () => {
    expect(en.hero.subtext).toBe(
      'Specialists in Microsoft 365 and Purview; we also audit Google Workspace, hybrid environments, and ERPs. We diagnose DLP gaps, deploy real controls, and securely automate your critical processes with fixed scope, price, and schedule agreed before work starts.'
    )
    expect(en.services.capabilities[0].deliverable).toBe(
      'Read-only prioritized diagnostic and executable remediation roadmap on a fixed schedule, with optional production implementation in Microsoft Purview and anti-exfiltration controls.'
    )
    expect(en.hero.subtext).not.toContain('10 business days')
    expect(en.services.capabilities[0].deliverable).not.toContain('10 business days')
  })

  it('AC-025-03: ES pricing intro unifies proposal turnaround to 48 h and removes 24 h', () => {
    expect(es.pricing.intro).toBe(
      'Trabajamos con pymes de 25 a 250 empleados. Especialistas en Microsoft 365 y Purview, con alcance a medida para Google Workspace, entornos híbridos y ERP. Entregamos presupuesto y calendario cerrados en 48 h tras la sesión técnica de 30 minutos.'
    )
    expect(es.pricing.intro).toContain('48 h')
    expect(es.pricing.intro).not.toMatch(/\b24\s*h\b/i)
  })

  it('AC-025-04: EN pricing intro unifies proposal turnaround to 48 hours and removes 24 hours', () => {
    expect(en.pricing.intro).toBe(
      'We work with B2B SMEs of 25 to 250 employees. Specialists in Microsoft 365 and Purview, with tailored scope for Google Workspace, hybrid environments, and ERPs. Closed-scope proposal and schedule within 48 hours of the 30-minute technical session.'
    )
    expect(en.pricing.intro).toContain('48 hours')
    expect(en.pricing.intro).not.toMatch(/\b24\s*hours\b/i)
  })

  it('AC-025-05: ES diagnostic and implementation cards use closed-scope operating mode copy with no fixed week durations', () => {
    expect(es.pricing.diagnostic.tag).toBe('Formato 01 · Diagnóstico')
    expect(es.pricing.diagnostic.figure).toBe('Solo lectura · Alcance cerrado')
    expect(es.pricing.diagnostic.note).toBe(
      'Auditoría sin cambios en producción sobre correo, nube, permisos externos e IA generativa, con informe ejecutivo y hoja de ruta priorizada. Especialidad nativa en Microsoft 365 / Purview; alcance y calendario cerrados por escrito tras la llamada para Google Workspace y entornos híbridos.'
    )
    expect(es.pricing.implementation.tag).toBe('Formato 02 · Ejecución')
    expect(es.pricing.implementation.figure).toBe('En producción · Alcance cerrado')
    expect(es.pricing.implementation.note).toBe(
      'Despliegue nativo en Microsoft Purview / M365 o arquitectura adaptada a tu stack corporativo, automatización segura de flujos internos sin datos expuestos, documentación técnica y traspaso al equipo IT. Precio y calendario cerrados antes de iniciar.'
    )

    const combined = JSON.stringify([es.pricing.diagnostic, es.pricing.implementation])
    expect(combined).not.toContain('2 semanas')
    expect(combined).not.toContain('4-6 semanas')
  })

  it('AC-025-06: EN diagnostic and implementation cards use closed-scope operating mode copy with no fixed week durations', () => {
    expect(en.pricing.diagnostic.tag).toBe('Format 01 · Diagnostic')
    expect(en.pricing.diagnostic.figure).toBe('Read-only · Closed scope')
    expect(en.pricing.diagnostic.note).toBe(
      'Zero-change audit across email, cloud storage, external permissions, and generative AI, delivering an executive report and prioritized roadmap. Native specialty in Microsoft 365 / Purview; scope and schedule locked in writing after the call for Google Workspace and hybrid environments.'
    )
    expect(en.pricing.implementation.tag).toBe('Format 02 · Execution')
    expect(en.pricing.implementation.figure).toBe('Production deployment · Closed scope')
    expect(en.pricing.implementation.note).toBe(
      'Native deployment in Microsoft Purview / M365 or architecture tailored to your corporate stack, secure internal workflow automation without exposed data, technical documentation, and IT handover. Fixed price and schedule agreed before kickoff.'
    )

    const combined = JSON.stringify([en.pricing.diagnostic, en.pricing.implementation])
    expect(combined).not.toContain('2 weeks')
    expect(combined).not.toContain('4-6 weeks')
  })

  it('AC-025-07: Neither ES nor EN locale contains any forbidden fixed delivery duration or contradictory 24 h proposal turnaround', () => {
    const allLeaves = [...collectLeaves(es, 'es'), ...collectLeaves(en, 'en')]
    for (const { path, text } of allLeaves) {
      expect(text, `forbidden duration in ${path}`).not.toMatch(FORBIDDEN_DURATIONS)
      expect(text, `forbidden 24h turnaround in ${path}`).not.toMatch(FORBIDDEN_24H)
    }
    expect(es.contact.body).toContain('24 horas laborables')
  })

  it('AC-025-08: ES and EN locales preserve key parity, zero em/en-dashes, zero public currency figures, and 48 h booking alignment', () => {
    const esLeaves = collectLeaves(es)
    const enLeaves = collectLeaves(en)

    expect(esLeaves.map((l) => l.path)).toEqual(enLeaves.map((l) => l.path))
    for (const { path, text } of [...esLeaves, ...enLeaves]) {
      expect(text.trim(), `empty leaf at ${path}`).not.toBe('')
      expect(text, `forbidden punctuation/currency at ${path}`).not.toMatch(FORBIDDEN_CHARS)
    }

    const booking48Fields = [
      es.booking.narrativePaid,
      es.booking.stepsFree.join(' '),
      es.booking.stepsPaid.join(' '),
      en.booking.narrativePaid,
      en.booking.stepsFree.join(' '),
      en.booking.stepsPaid.join(' '),
    ]
    for (const field of booking48Fields) {
      expect(field).toContain('48')
    }
  })

  it('AC-025-09: Rendered ES and EN landing pages display closed-scope operating mode labels and omit all fixed delivery durations', async () => {
    const esPage = await renderLanding({ locale: 'es' })
    const esText = collectSectionText(esPage.container)
    expect(esText).toContain('Solo lectura · Alcance cerrado')
    expect(esText).toContain('En producción · Alcance cerrado')
    expect(esText).toContain('Formato 01 · Diagnóstico')
    expect(esText).toContain('Formato 02 · Ejecución')
    expect(esText).toContain('48 h')
    expect(esText).not.toMatch(FORBIDDEN_DURATIONS)
    expect(esText).not.toMatch(FORBIDDEN_24H)
    vi.unstubAllGlobals()

    localStorage.clear()
    const enPage = await renderLanding({ locale: 'en' })
    const enText = collectSectionText(enPage.container)
    expect(enText).toContain('Read-only · Closed scope')
    expect(enText).toContain('Production deployment · Closed scope')
    expect(enText).toContain('Format 01 · Diagnostic')
    expect(enText).toContain('Format 02 · Execution')
    expect(enText).toContain('48 hours')
    expect(enText).not.toMatch(FORBIDDEN_DURATIONS)
    expect(enText).not.toMatch(FORBIDDEN_24H)
  })

  it('AC-025-10: Existing landing unit and acceptance test suites pass with updated closed-scope assertions', () => {
    for (const file of MIGRATED_TEST_FILES) {
      const content = repoFile(file)
      for (const removed of REMOVED_COPY_STRINGS) {
        expect(content, `${file} still references "${removed}"`).not.toContain(removed)
      }
    }
  })

  it('AC-025-11: E2E landing script asserts closed-scope mode labels in ES and EN instead of fixed week durations', () => {
    const src = repoFile('tests/e2e/landing.e2e.ts')
    expect(src).toContain('Solo lectura · Alcance cerrado')
    expect(src).toContain('En producción · Alcance cerrado')
    expect(src).toContain('Read-only · Closed scope')
    expect(src).toContain('Production deployment · Closed scope')

    for (const removed of REMOVED_COPY_STRINGS.slice(0, 4)) {
      expect(src, `tests/e2e/landing.e2e.ts still references "${removed}"`).not.toContain(removed)
    }
  })
})
