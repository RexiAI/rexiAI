import { describe, expect, it } from 'vitest'

import { buildDirectOperatorBody } from '../domain/emailDirect'
import {
  evaluateQualification,
  qualificationEmailRows,
  qualificationSubject,
  type BookingQualification,
} from '../domain/qualification'

const QUALIFIED_LEAD: BookingQualification = {
  company: 'Industrias Norte S.L.',
  companySize: '51_150',
  usesM365: 'yes',
  primaryNeed: 'dlp_audit',
  notes: '80 usuarios en Business Premium',
}

describe('B2B booking qualification', () => {
  it('marks 25-250 M365 corporate email leads as QUALIFIED with MXToolbox link', () => {
    const summary = evaluateQualification('ciso@industriasnorte.es', QUALIFIED_LEAD)
    expect(summary.status).toBe('QUALIFIED')
    expect(summary.flags).toEqual([])
    expect(summary.mxToolboxUrl).toBe(
      'https://mxtoolbox.com/SuperTool.aspx?action=mx%3aindustriasnorte.es'
    )
    expect(qualificationSubject('ciso@industriasnorte.es', QUALIFIED_LEAD)).toBe(
      '[QUALIFIED] Nueva sesión: Industrias Norte S.L. (51-150 empleados)'
    )
  })

  it('marks non-ICP leads as REVIEW with explicit reason flags', () => {
    const smallNonM365: BookingQualification = {
      company: 'Taller Sur',
      companySize: 'under_25',
      usesM365: 'no',
      primaryNeed: 'automation',
    }
    const summary = evaluateQualification('owner@gmail.com', smallNonM365)
    expect(summary.status).toBe('REVIEW')
    expect(summary.flags).toEqual(['<25', 'NO_M365', 'FREE_EMAIL'])
    expect(qualificationSubject('owner@gmail.com', smallNonM365)).toBe(
      '[REVIEW: <25, NO_M365, FREE_EMAIL] Nueva sesión: Taller Sur (< 25 empleados)'
    )
  })

  it('includes qualification fields and MXToolbox link in direct operator email', () => {
    const rows = qualificationEmailRows('ciso@industriasnorte.es', QUALIFIED_LEAD)
    expect(rows.map((r) => r.label)).toEqual([
      'Empresa',
      'Tamaño',
      'Microsoft 365',
      'Motivo principal',
      'Contexto',
      'Verificar MX',
    ])

    const email = buildDirectOperatorBody({
      clientName: 'Ana López',
      clientEmail: 'ciso@industriasnorte.es',
      date: '2026-12-22',
      startTime: '10:00',
      hours: 1,
      amountCents: 0,
      joinUrl: 'https://meet.rexi-ai.com/abc',
      qualification: QUALIFIED_LEAD,
    })
    expect(email.subject).toContain('[QUALIFIED]')
    expect(email.subject).toContain('Industrias Norte S.L.')
    expect(email.text).toContain('Industrias Norte S.L.')
    expect(email.text).toContain('51-150 empleados')
    expect(email.text).toContain('mxtoolbox.com')
  })
})
