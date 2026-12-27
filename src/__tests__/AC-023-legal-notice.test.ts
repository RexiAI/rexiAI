// AC-023-02..04: /legal route, content and footer.
import { render, screen, fireEvent, within } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App from '../App'
import { LEGAL_ENTITY } from '../content/legalEntity'
import { legalNotice } from '../content/legalNotice'
import { es, en } from '../i18n/dictionary'
import { isLegalNoticePath } from '../pages/routing'

function atPath(path: string) {
  Object.defineProperty(window, 'location', {
    value: new URL(`https://www.rexi-ai.com${path}`),
    writable: true,
  })
}

beforeEach(() => {
  localStorage.clear()
  localStorage.setItem('rexi-locale', 'es')
})
afterEach(() => {
  atPath('/')
  vi.unstubAllEnvs()
})

describe('route', () => {
  it('AC-023-02-01 /legal renders the legal notice', () => {
    atPath('/legal')
    render(createElement(App))
    expect(screen.getByRole('heading', { level: 1, name: 'Aviso legal' })).toBeInTheDocument()
    expect(screen.queryByText(es.hero.headline)).not.toBeInTheDocument()
  })
  it('AC-023-02-02 /aviso-legal/ alias renders it', () => {
    atPath('/aviso-legal/')
    render(createElement(App))
    expect(screen.getByRole('heading', { level: 1, name: 'Aviso legal' })).toBeInTheDocument()
  })
  it('AC-023-02-03 missing pathname is false', () => {
    Object.defineProperty(window, 'location', { value: { href: 'x' }, writable: true })
    expect(isLegalNoticePath()).toBe(false)
  })
  it('AC-023-02-04 /privacy still renders privacy', () => {
    atPath('/privacy')
    render(createElement(App))
    expect(
      screen.getByRole('heading', { level: 1, name: 'Política de Privacidad' })
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1, name: 'Aviso legal' })).not.toBeInTheDocument()
    expect(isLegalNoticePath()).toBe(false)
  })
})

describe('content', () => {
  it('AC-023-03-01 identity block from LEGAL_ENTITY', () => {
    atPath('/legal')
    render(createElement(App))
    const main = screen.getByRole('main')
    expect(within(main).getByText(new RegExp(LEGAL_ENTITY.name))).toBeInTheDocument()
    expect(within(main).getByText(/autónomo/)).toBeInTheDocument()
    expect(within(main).getByText(LEGAL_ENTITY.address)).toBeInTheDocument()
    const mail = within(main).getByRole('link', { name: LEGAL_ENTITY.email })
    expect(mail.getAttribute('href')).toBe(`mailto:${LEGAL_ENTITY.email}`)
  })
  it('AC-023-03-02 mandatory sections, locale parity', () => {
    const ids = ['objeto', 'propiedad-intelectual', 'responsabilidad']
    for (const doc of [legalNotice.es, legalNotice.en]) {
      const got = doc.sections.map((s) => s.id)
      for (const id of ids) expect(got).toContain(id)
    }
    expect(legalNotice.en.sections.length).toBe(legalNotice.es.sections.length)
  })
  it('AC-023-03-03 language switch', () => {
    atPath('/legal')
    render(createElement(App))
    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Legal notice' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1, name: 'Aviso legal' })).not.toBeInTheDocument()
  })
  it('AC-023-03-04 NIF shows a visible placeholder until provided', () => {
    atPath('/legal')
    render(createElement(App))
    expect(screen.getByText('«NIF»')).toBeInTheDocument()
  })
  it('AC-023-03-05 NIF shown when provided', async () => {
    vi.resetModules()
    vi.stubEnv('VITE_LEGAL_NIF', 'X1234567Z')
    const { default: Fresh } = await import('../App')
    atPath('/legal')
    render(createElement(Fresh))
    expect(screen.getByText('X1234567Z')).toBeInTheDocument()
  })
})

describe('footer', () => {
  function expectLegalFooter(label: string) {
    const footer = screen.getByRole('contentinfo')
    expect(footer).toHaveTextContent(LEGAL_ENTITY.name)
    const link = within(footer).getByRole('link', { name: label })
    expect(link.getAttribute('href')).toBe('/legal')
  }
  it('AC-023-04-01 landing footer', () => {
    render(createElement(App))
    expectLegalFooter('Aviso legal')
  })
  it('AC-023-04-02 footer on privacy and legal pages', () => {
    atPath('/privacy')
    const a = render(createElement(App))
    expectLegalFooter('Aviso legal')
    a.unmount()
    atPath('/legal')
    render(createElement(App))
    expectLegalFooter('Aviso legal')
  })
  it('AC-023-04-03 English label, privacy link remains', () => {
    render(createElement(App))
    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    expectLegalFooter('Legal notice')
    expect(screen.getByRole('link', { name: en.footer.privacy })).toBeInTheDocument()
  })
})
