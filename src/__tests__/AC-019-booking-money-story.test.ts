// AC-019 Task 7 — booking: one money story per mode
// (20-acceptance/AC-019-07-booking-money-story.md).
// Migrated to Spec 024 B2B 30-min diagnostic positioning while preserving AC-019-15 and AC-019-16.
import { render, screen, waitFor } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { elementTexts } from './landing-harness'

async function renderBookingPair(options: { billingEnabled: boolean; locale?: 'es' | 'en' }) {
  if (options.locale) localStorage.setItem('rexi-locale', options.locale)
  vi.resetModules()
  vi.stubGlobal(
    'fetch',
    vi.fn((url: unknown) => {
      if (String(url).includes('/api/config')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ billingEnabled: options.billingEnabled }),
        } as Response)
      }
      return Promise.resolve({ ok: true, status: 200, json: async () => ({}) } as Response)
    })
  )
  const { I18nProvider } = await import('../i18n/I18nContext')
  const { BookingIntro } = await import('../components/BookingIntro')
  const { BookingWidget } = await import('../components/BookingWidget')
  const view = render(
    createElement(
      I18nProvider,
      null,
      createElement(
        'section',
        { id: 'booking' },
        createElement(BookingIntro),
        createElement(BookingWidget)
      )
    )
  )
  await waitFor(() => expect(view.container.querySelector('.booking__pending')).toBeNull())
  return view
}

const STRIKE_CLASS = ['line', 'through'].join('-')

function booking(container: HTMLElement): HTMLElement {
  const section = container.querySelector('#booking')
  if (!section) throw new Error('#booking did not render')
  return section as HTMLElement
}

function narrative(section: HTMLElement): string {
  return section.querySelector('.booking__narrative')?.textContent ?? ''
}

function steps(section: HTMLElement): string[] {
  return Array.from(section.querySelectorAll('.booking-steps li')).map((li) => li.textContent ?? '')
}

function card(container: HTMLElement): HTMLElement {
  const el = container.querySelector('.booking-card')
  if (!el) throw new Error('.booking-card did not render')
  return el as HTMLElement
}

describe('AC-019 booking money story', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-019-15: free mode tells the B2B diagnostic story and shows no price machinery', async () => {
    const { container } = await renderBookingPair({ billingEnabled: false, locale: 'en' })
    const section = booking(container)

    expect(narrative(section)).toBe(en.booking.narrativeFree)
    expect(steps(section)).toEqual(en.booking.stepsFree)
    expect(card(container).textContent).toContain(en.booking.freeNote)

    expect(elementTexts(container)).not.toContain('FREE')
    expect(elementTexts(container)).not.toContain('GRATIS')
    expect(container.querySelector('s, del, strike')).toBeNull()
    expect(container.textContent).not.toContain(en.booking.priceLine)
    expect(container.textContent).not.toContain(en.booking.narrativePaid)

    expect(screen.getByRole('button', { name: en.booking.form.submitFree })).toBeTruthy()
  })

  it('AC-019-15: the Spanish free mode mirrors it', async () => {
    localStorage.setItem('rexi-locale', 'es')
    const { container } = await renderBookingPair({ billingEnabled: false })
    const section = booking(container)

    expect(narrative(section)).toBe(es.booking.narrativeFree)
    expect(steps(section)).toEqual(es.booking.stepsFree)
    expect(screen.getByRole('button', { name: es.booking.form.submitFree })).toBeTruthy()
  })

  it('AC-019-16: paid mode tells the technical diagnostic story and shows one unstruck price line', async () => {
    const { container } = await renderBookingPair({ billingEnabled: true, locale: 'en' })
    const section = booking(container)
    const panel = card(container)

    expect(narrative(section)).toBe(en.booking.narrativePaid)
    expect(steps(section)).toEqual(en.booking.stepsPaid)

    const prices = Array.from(panel.querySelectorAll('p')).filter(
      (p) => p.textContent === en.booking.priceLine
    )
    expect(prices).toHaveLength(1)
    const price = prices[0]
    expect(price.closest('s, del, strike')).toBeNull()
    expect(price.className).not.toContain('was')
    expect(price.className).not.toContain(STRIKE_CLASS)

    expect(elementTexts(panel)).not.toContain('FREE')
    expect(elementTexts(panel)).not.toContain('GRATIS')
    expect(container.textContent).not.toContain(en.booking.narrativeFree)

    expect(screen.getByRole('button', { name: en.booking.form.submit })).toBeTruthy()
  })

  it('AC-019-16: the Spanish paid mode mirrors it', async () => {
    localStorage.setItem('rexi-locale', 'es')
    const { container } = await renderBookingPair({ billingEnabled: true })
    const section = booking(container)

    expect(narrative(section)).toBe(es.booking.narrativePaid)
    expect(steps(section)).toEqual(es.booking.stepsPaid)
    expect(
      Array.from(card(container).querySelectorAll('p')).filter(
        (p) => p.textContent === es.booking.priceLine
      )
    ).toHaveLength(1)
    expect(screen.getByRole('button', { name: es.booking.form.submit })).toBeTruthy()
  })
})
