import { describe, expect, it } from 'vitest'

import { buildDirectOperatorBody } from '../domain/emailDirect'
import {
  evaluateQualification,
  qualificationEmailRows,
  qualificationSubject,
  type BookingQualification,
} from '../domain/qualification'

const QUALIFIED_M365_LEAD: BookingQualification = {
  company: 'Industrias Norte S.L.',
  companySize: '51_150',
  environment: 'm365',
  primaryNeed: 'dlp_audit',
  notes: '80 usuarios en Business Premium',
}

describe('B2B booking qualification', () => {
  it('marks 25-250 M365 corporate email leads as QUALIFIED with MXToolbox link', () => {
    const summary = evaluateQualification('ciso@industriasnorte.es', QUALIFIED_M365_LEAD)
    expect(summary.status).toBe('QUALIFIED')
    expect(summary.flags).toEqual([])
    expect(summary.mxToolboxUrl).toBe(
      'https://mxtoolbox.com/SuperTool.aspx?action=mx%3aindustriasnorte.es'
    )
    expect(qualificationSubject('ciso@industriasnorte.es', QUALIFIED_M365_LEAD)).toBe(
      '[QUALIFIED] Nueva sesión: Industrias Norte S.L. (51-150 empleados)'
    )
  })

  it('marks 25-250 Google Workspace or hybrid/ERP leads as QUALIFIED_CUSTOM_STACK', () => {
    const hybridLead: BookingQualification = {
      company: 'Logística Sur S.A.',
      companySize: '25_50',
      environment: 'hybrid_erp',
      primaryNeed: 'both',
    }
    const summary = evaluateQualification('it@logisticasur.es', hybridLead)
    expect(summary.status).toBe('QUALIFIED_CUSTOM_STACK')
    expect(summary.flags).toEqual([])
    expect(qualificationSubject('it@logisticasur.es', hybridLead)).toBe(
      '[QUALIFIED - STACK A MEDIDA] Nueva sesión: Logística Sur S.A. (25-50 empleados)'
    )
  })

  it('marks <25, other stack, or free-email leads as REVIEW with explicit reason flags', () => {
    const smallOther: BookingQualification = {
      company: 'Taller Sur',
      companySize: 'under_25',
      environment: 'other',
      primaryNeed: 'automation',
    }
    const summary = evaluateQualification('owner@gmail.com', smallOther)
    expect(summary.status).toBe('REVIEW')
    expect(summary.flags).toEqual(['<25', 'OTHER_STACK', 'FREE_EMAIL'])
    expect(qualificationSubject('owner@gmail.com', smallOther)).toBe(
      '[REVIEW: <25, OTHER_STACK, FREE_EMAIL] Nueva sesión: Taller Sur (< 25 empleados)'
    )
  })

  it('includes qualification fields and MXToolbox link in direct operator email', () => {
    const rows = qualificationEmailRows('ciso@industriasnorte.es', QUALIFIED_M365_LEAD)
    expect(rows.map((r) => r.label)).toEqual([
      'Empresa',
      'Tamaño',
      'Entorno principal',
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
      qualification: QUALIFIED_M365_LEAD,
    })
    expect(email.subject).toContain('[QUALIFIED]')
    expect(email.subject).toContain('Industrias Norte S.L.')
    expect(email.text).toContain('Industrias Norte S.L.')
    expect(email.text).toContain('51-150 empleados')
    expect(email.text).toContain('mxtoolbox.com')
  })
})
