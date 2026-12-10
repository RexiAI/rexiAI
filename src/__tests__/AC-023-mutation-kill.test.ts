// AC-023 mutation-kill: pins routing, document title lifecycle, footer links.
import { render, screen, within } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import App from '../App'
import { legalNotice } from '../content/legalNotice'
import { isCancelPath, isLegalNoticePath, isPrivacyPath, isSuccessPath } from '../pages/routing'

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
afterEach(() => atPath('/'))

describe('AC-023-02 routing predicates', () => {
  it('AC-023-02-05 exact matching with trailing-slash trimming', () => {
    const cases: [string, boolean, boolean][] = [
      ['/legal', true, false],
      ['/aviso-legal', true, false],
      ['/legal///', true, false],
      ['/aviso-legal//', true, false],
      ['/legal/x', false, false],
      ['/', false, false],
      ['/privacy', false, true],
      ['/privacidad//', false, true],
      ['/privacy/x', false, false],
    ]
    for (const [p, legal, priv] of cases) {
      atPath(p)
      expect([p, isLegalNoticePath(), isPrivacyPath()]).toEqual([p, legal, priv])
    }
  })
  it('AC-023-02-06 booking paths', () => {
    atPath('/booking/success')
    expect([isSuccessPath(), isCancelPath()]).toEqual([true, false])
    atPath('/booking/cancel')
    expect([isSuccessPath(), isCancelPath()]).toEqual([false, true])
  })
  it('AC-023-02-07 missing location.pathname is false for every predicate', () => {
    Object.defineProperty(window, 'location', { value: { href: 'x' }, writable: true })
    expect(isPrivacyPath()).toBe(false)
    expect(isLegalNoticePath()).toBe(false)
  })
})

describe('AC-023-03 legal notice page', () => {
  it('AC-023-03-05 title set, restored on unmount, mailto and sections rendered', () => {
    atPath('/legal')
    const { unmount } = render(createElement(App))
    expect(document.title).toBe('Aviso legal · RexiAI')
    const main = screen.getByRole('main')
    expect(main.querySelector('a[href^="mailto:"]')).not.toBeNull()
    for (const s of legalNotice.es.sections) {
      expect(main.querySelector(`#${s.id}`)).not.toBeNull()
      for (const p of s.paragraphs) expect(within(main).getByText(p)).toBeInTheDocument()
    }
    expect(main.querySelector('a.privacy__back[href="/"]')?.textContent).toBe(
      `← ${legalNotice.es.backHome}`
    )
    unmount()
    expect(document.title).toBe('RexiAI')
  })
  it('AC-023-03-06 privacy title lifecycle', () => {
    atPath('/privacy')
    const { unmount } = render(createElement(App))
    expect(document.title).toBe('Política de Privacidad · RexiAI')
    unmount()
    expect(document.title).toBe('RexiAI')
  })
})

describe('AC-023-04 footer', () => {
  it('AC-023-04-04 footer text and link classes', () => {
    atPath('/legal')
    render(createElement(App))
    const footer = screen.getByRole('contentinfo')
    expect(footer.textContent).toMatch(/^RexiAI · \S/)
    const links = footer.querySelectorAll('a.footer__link')
    expect(Array.from(links).map((a) => a.getAttribute('href'))).toEqual(['/privacy', '/legal'])
  })
})
