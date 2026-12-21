import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { renderLanding, section } from './landing-harness'

const EXPECTED_TRADES_ES = ['Control de datos (M365 / DLP)', 'Operación y ERP']
const EXPECTED_TRADES_EN = ['Data control (M365 / DLP)', 'Operations & ERP']

const ES_DLP_CONTROL = {
  id: 'dlp-control',
  trade: 'Control de datos (M365 / DLP)',
  before:
    'Carpetas de SharePoint y enlaces de OneDrive compartidos sin caducidad ni visibilidad sobre qué sale fuera.',
  after:
    'Etiquetas de sensibilidad, políticas DLP activas en Microsoft Purview y alertas claras sobre intentos de exfiltración.',
}

const ES_ERP_OPERATIONS = {
  id: 'erp-operations',
  trade: 'Operación y ERP',
  before:
    'Facturas, pedidos y partes volcados a mano entre correo, Excel y el ERP con errores recurrentes.',
  after:
    'Integración automatizada sobre tu infraestructura, con validación de datos, registros de auditoría y control total.',
}

const EN_DLP_CONTROL = {
  id: 'dlp-control',
  trade: 'Data control (M365 / DLP)',
  before:
    'SharePoint folders and OneDrive links shared externally with no expiration and zero visibility into outgoing data.',
  after:
    'Sensitivity labels, active Microsoft Purview DLP policies, and clear alerts on exfiltration attempts.',
}

const EN_ERP_OPERATIONS = {
  id: 'erp-operations',
  trade: 'Operations & ERP',
  before:
    'Invoices, orders, and reports re-keyed by hand across email, spreadsheets, and the ERP with recurring errors.',
  after:
    'Automated integration running on your infrastructure, with data validation, audit logs, and full control.',
}

function tradeRows(container: HTMLElement): string[] {
  return Array.from(section(container, 'services').querySelectorAll('.example-row__trade')).map(
    (el) => el.textContent ?? ''
  )
}

describe('AC-028 remove technical remediation example', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-028-01: ES and EN examples list only dlp-control and erp-operations', () => {
    const expectedIds = ['dlp-control', 'erp-operations']
    expect(es.services.examples.map((example) => example.id)).toEqual(expectedIds)
    expect(en.services.examples.map((example) => example.id)).toEqual(expectedIds)
  })

  it('AC-028-02: no Remediación técnica or Technical remediation trade remains', () => {
    for (const example of es.services.examples) {
      expect(example.trade).not.toBe('Remediación técnica')
    }
    for (const example of en.services.examples) {
      expect(example.trade).not.toBe('Technical remediation')
    }
  })

  it('AC-028-03: remaining examples are unchanged', () => {
    const esById = Object.fromEntries(es.services.examples.map((example) => [example.id, example]))
    const enById = Object.fromEntries(en.services.examples.map((example) => [example.id, example]))

    expect(esById['dlp-control']).toEqual(ES_DLP_CONTROL)
    expect(esById['erp-operations']).toEqual(ES_ERP_OPERATIONS)
    expect(enById['dlp-control']).toEqual(EN_DLP_CONTROL)
    expect(enById['erp-operations']).toEqual(EN_ERP_OPERATIONS)
  })

  it('AC-028-04: founder bio keeps its wording', () => {
    expect(es.about.bio).toContain('remediación técnica')
  })

  it('AC-028-05: ES landing renders two example rows in order', async () => {
    const { container } = await renderLanding({ locale: 'es' })
    const rows = section(container, 'services').querySelectorAll('ol.examples li.example-row')

    expect(rows).toHaveLength(2)
    expect(tradeRows(container)).toEqual(EXPECTED_TRADES_ES)
  })

  it('AC-028-06: EN landing renders two example rows in order', async () => {
    const { container } = await renderLanding({ locale: 'en' })
    const rows = section(container, 'services').querySelectorAll('ol.examples li.example-row')

    expect(rows).toHaveLength(2)
    expect(tradeRows(container)).toEqual(EXPECTED_TRADES_EN)
  })

  it('AC-028-07: no technical-remediation row in the DOM', async () => {
    for (const locale of ['es', 'en'] as const) {
      const { container } = await renderLanding({ locale })
      const services = section(container, 'services')
      expect(services.querySelector('[data-example="technical-remediation"]')).toBeNull()
      vi.unstubAllGlobals()
    }
  })

  it('AC-028-08: remaining rows keep labels and decorative arrow', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      const rows = Array.from(section(container, 'services').querySelectorAll('.example-row'))
      const dict = locale === 'es' ? es : en

      expect(rows).toHaveLength(2)
      for (const row of rows) {
        const labels = Array.from(row.querySelectorAll('.example-row__label')).map(
          (label) => label.textContent
        )
        expect(labels).toEqual([dict.services.beforeLabel, dict.services.afterLabel])
        expect(row.querySelector('.example-row__arrow')?.getAttribute('aria-hidden')).toBe('true')
      }
      vi.unstubAllGlobals()
    }
  })
})
