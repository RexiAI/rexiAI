// AC-023 mutation-kill: observable structure/classes of Privacy, LegalNotice and Footer.
import { render } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import App from '../App'
import { legalNotice } from '../content/legalNotice'
import { privacy } from '../content/privacy'

function atPath(path: string) {
  Object.defineProperty(window, 'location', {
    value: new URL(`https://www.rexi-ai.com${path}`),
    writable: true,
  })
}
const texts = (els: Iterable<Element>) => Array.from(els).map((e) => e.textContent)

type PSection = (typeof privacy.es.sections)[number]

function expectTable(el: Element, t: PSection['table']) {
  if (!t) return
  const ths = el.querySelectorAll('thead th')
  expect(texts(ths)).toEqual([...t.headers])
  ths.forEach((th) => expect(th.getAttribute('scope')).toBe('col'))
  const rows = el.querySelectorAll('tbody tr')
  expect(rows).toHaveLength(t.rows.length)
  rows.forEach((r, ri) => expect(texts(r.querySelectorAll('td'))).toEqual([...t.rows[ri]]))
}

function expectPrivacySection(el: Element, s: PSection) {
  expect(el.id).toBe(s.id)
  expect(el.querySelector('h2.privacy__heading')?.textContent).toBe(s.heading)
  expect(texts(el.querySelectorAll('p.privacy__text'))).toEqual([...(s.paragraphs ?? [])])
  expect(texts(el.querySelectorAll('ul.privacy__list > li'))).toEqual([...(s.list ?? [])])
  expect(el.querySelectorAll('ul')).toHaveLength(s.list ? 1 : 0)
  const wrap = 'div.privacy__table-wrap > table.privacy__table'
  expect(el.querySelectorAll(wrap)).toHaveLength(s.table ? 1 : 0)
  expectTable(el, s.table)
}

function expectFooterLinks(footer: Element) {
  const [priv, legal] = Array.from(footer.querySelectorAll('a.footer__link'))
  expect(priv.getAttribute('href')).toBe('/privacy')
  expect(legal.getAttribute('href')).toBe('/legal')
  expect(footer.textContent).toContain(`${priv.textContent} ${legal.textContent}`)
  expect(footer.textContent).toMatch(/\. \S/)
  expect(footer.querySelectorAll(':scope > span')).toHaveLength(2)
}

beforeEach(() => {
  localStorage.clear()
  localStorage.setItem('rexi-locale', 'es')
})
afterEach(() => atPath('/'))

describe('AC-023-03 privacy rendering', () => {
  it('AC-023-03-10 renders every section with its paragraphs, list and table', () => {
    atPath('/privacy')
    const { container } = render(createElement(App))
    const doc = privacy.es
    expect(container.querySelector('h1.privacy__title')?.textContent).toBe(doc.title)
    expect(container.querySelector('p.privacy__updated')?.textContent).toBe(doc.updated)
    expect(texts(container.querySelectorAll('p.privacy__text--lead'))).toEqual([...doc.intro])
    const sections = container.querySelectorAll('section.privacy__section')
    expect(sections).toHaveLength(doc.sections.length)
    doc.sections.forEach((s, i) => expectPrivacySection(sections[i], s))
    const back = container.querySelector('a.privacy__back')
    expect(back?.getAttribute('href')).toBe('/')
    expect(back?.textContent).toBe(`← ${doc.backHome}`)
  })
})

describe('AC-023-03 legal notice and footer classes', () => {
  it('AC-023-03-11 legal notice classes, ids and back link', () => {
    atPath('/legal')
    const { container } = render(createElement(App))
    const doc = legalNotice.es
    expect(container.querySelector('div.privacy main#main.privacy__main')).not.toBeNull()
    expect(container.querySelector('h1.privacy__title')?.textContent).toBe(doc.title)
    const sections = container.querySelectorAll('section.privacy__section')
    expect(sections).toHaveLength(doc.sections.length + 1)
    expect(sections[0].querySelector('h2.privacy__heading')?.textContent).toBe(doc.identityHeading)
    doc.sections.forEach((s, i) => {
      const el = sections[i + 1]
      expect(el.id).toBe(s.id)
      expect(texts(el.querySelectorAll('p.privacy__text'))).toEqual([...s.paragraphs])
    })
    expect(container.querySelector('a.privacy__back')?.getAttribute('href')).toBe('/')
    expect(container.querySelector('dl.privacy__text')).not.toBeNull()
  })
  it('AC-023-03-12 footer element, class and link classes', () => {
    atPath('/legal')
    const { container } = render(createElement(App))
    const footer = container.querySelector('footer.footer')
    expect(footer).not.toBeNull()
    expect(footer?.querySelectorAll('a.footer__link')).toHaveLength(2)
    expect(footer?.querySelector('span')?.textContent).toMatch(/^RexiAI · /)
    expect(footer?.textContent).toContain(`© ${new Date().getFullYear()} RexiAI.`)
    expectFooterLinks(footer as Element)
  })
})
