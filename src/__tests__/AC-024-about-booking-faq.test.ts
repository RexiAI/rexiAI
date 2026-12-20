import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { amounts, fold, renderLanding, section } from './landing-harness'

function textOf(root: Element, selector: string): string {
  const el = root.querySelector(selector)
  return el ? (el.textContent ?? '') : ''
}

function assertAboutForLocale(container: HTMLElement, locale: 'es' | 'en'): void {
  const about = section(container, 'about')
  expect(textOf(about, '.about__name')).toBe('Daniel Bueno')
  const expectedRole =
    locale === 'es'
      ? 'Fundador e Ingeniero de Software · RexiAI'
      : 'Founder & Software Engineer · RexiAI'
  expect(textOf(about, '.about__role')).toBe(expectedRole)

  const location = fold(textOf(about, '.about__location'))
  expect(location).toMatch(/espana|spain/)
  expect(location).not.toContain('miami')

  const bio = fold(textOf(about, '.about__bio'))
  for (const fact of [
    'universidad de valladolid',
    'open digital services',
    'santander',
    'grupo bme',
    'verisure',
    'cissp',
  ]) {
    expect(bio).toContain(fact)
  }
  expect(bio).not.toContain('padel')
  expect(bio).not.toContain('miami')

  const hrefs = Array.from(about.querySelectorAll('.about__links a')).map((a) =>
    a.getAttribute('href')
  )
  expect(hrefs).toContain('mailto:info@rexi-ai.com')
  expect(hrefs).toContain('https://github.com/RexiAI')
}

function assertFaqItems(faq: HTMLElement): void {
  const items = faq.querySelectorAll('details.faq__item')
  expect(items).toHaveLength(5)
  for (const item of items) {
    expect(textOf(item, 'summary.faq__summary').trim()).not.toBe('')
    expect(textOf(item, 'p.faq__answer').trim()).not.toBe('')
  }
  const full = fold(faq.textContent ?? '')
  for (const term of ['cissp', 'nda', '28', 'microsoft 365', 'tenant', 'dlp', 'soc', 'erp']) {
    expect(full).toContain(term)
  }
}

describe('AC-024-07 & AC-024-08: About, Contact, BookingSection, and FAQ B2B rebrand', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-024-20: About renders Daniel Bueno sober senior B2B profile', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      assertAboutForLocale(container, locale)
      vi.unstubAllGlobals()
    }
  })

  it('AC-024-21: Contact renders B2B corporate email fallback CTA', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      const contact = section(container, 'contact')

      expect(contact.querySelector('.contact__cta')?.getAttribute('href')).toBe(
        'mailto:info@rexi-ai.com'
      )
      const text = fold(contact.textContent ?? '')
      expect(text).not.toContain('cuentame que esta roto')
      expect(text).not.toContain('tell me what is broken')
      vi.unstubAllGlobals()
    }
  })

  it('AC-024-22: BookingSection renders 30-min B2B diagnostic heading, narrative, and 3-step flow', async () => {
    for (const billingEnabled of [false, true]) {
      localStorage.clear()
      const { container } = await renderLanding({ locale: 'es', billingEnabled })
      const booking = section(container, 'booking')

      expect(booking.querySelector('h2.booking__title')?.textContent).toBe(
        'Reserva una llamada técnica inicial (30 min, sin coste)'
      )
      const narrative = fold(booking.querySelector('.booking__narrative')?.textContent ?? '')
      expect(narrative).toContain('30 minutos')
      expect(narrative).toContain('microsoft 365')
      expect(narrative).toContain('dlp')

      const steps = Array.from(booking.querySelectorAll('ol.booking-steps li')).map(
        (li) => li.textContent
      )
      expect(steps).toEqual([
        'Elige hueco',
        'Revisamos tu entorno y prioridad',
        'Recibes propuesta cerrada en 48 h',
      ])
      expect(booking.textContent).not.toMatch(/1\.200|1,200|600/)
      vi.unstubAllGlobals()
    }
  })

  it('AC-024-23: BookingSection renders B2B qualification guidance without breaking the booking form API', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({
        locale,
        billingEnabled: false,
        availability: true,
      })
      const booking = section(container, 'booking')

      const qualification = booking.querySelector('.booking-qualification')
      expect(qualification).not.toBeNull()
      expect(qualification?.querySelectorAll('li')).toHaveLength(3)
      const qText = fold(qualification?.textContent ?? '')
      expect(qText).toMatch(/empresa|company/)
      expect(qText).toMatch(/empleados|employee/)
      expect(qText).toContain('microsoft 365')

      expect(booking.querySelector('input[type="date"]')).not.toBeNull()
      expect(booking.querySelector('input[type="email"]')).not.toBeNull()
      expect(booking.querySelector('input[name="name"], input[type="text"]')).not.toBeNull()
      expect(booking.querySelector('button[type="submit"]')).not.toBeNull()
      vi.unstubAllGlobals()
    }
  })

  it('AC-024-24: FAQ renders exactly 5 real B2B IT Director / CEO objections using native <details>/<summary>', async () => {
    const expectedIds = [
      'credentials-nda',
      'existing-it-provider',
      'tenant-data-ownership',
      'why-combine-dlp-automation',
      'no-soc-no-erp-replacement',
    ]
    expect(es.faq.items.map((i) => i.id)).toEqual(expectedIds)
    expect(en.faq.items.map((i) => i.id)).toEqual(expectedIds)

    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      assertFaqItems(section(container, 'faq'))
      vi.unstubAllGlobals()
    }
  })

  it('AC-024-25: FAQ contains no invented SLAs, no unlisted prices, and no NDA violations', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      const faqText = section(container, 'faq').textContent ?? ''

      expect(faqText).not.toContain('%')
      expect(faqText).not.toContain('99.9')
      expect(amounts(faqText)).toEqual([])
      expect(fold(faqText)).not.toContain('movil')
      expect(faqText).not.toMatch(/600|\$/)
      vi.unstubAllGlobals()
    }
  })
})
