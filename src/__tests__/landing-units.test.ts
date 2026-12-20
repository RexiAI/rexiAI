// Unit tests for landing boundary behaviours: unreadable-localStorage fallback,
// duration selector / hours API contract, heading hierarchy, and contact copy.
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { renderLanding } from './landing-harness'

const CONTACT_SELECTORS = ['#contact h2', '#contact .contact__body', '#contact .contact__cta']

function contactParts(container: HTMLElement): string[] {
  return CONTACT_SELECTORS.map((selector) => container.querySelector(selector)?.textContent ?? '')
}

function bookingBody(fetchMock: ReturnType<typeof vi.fn>): Record<string, unknown> {
  const call = fetchMock.mock.calls.find((entry) => String(entry[0]).includes('/api/bookings'))
  if (!call) throw new Error('no POST /api/bookings was made')
  return JSON.parse((call[1] as { body: string }).body)
}

async function fillAndSubmit(): Promise<void> {
  fireEvent.change(document.getElementById('booking-date') as HTMLInputElement, {
    target: { value: '2027-03-01' },
  })
  await waitFor(() => screen.getByText('10:00'))
  fireEvent.click(screen.getByText('10:00'))
  fireEvent.change(document.getElementById('booking-email') as HTMLInputElement, {
    target: { value: 'test@example.com' },
  })
  fireEvent.change(document.getElementById('booking-name') as HTMLInputElement, {
    target: { value: 'Ana López' },
  })
  fireEvent.change(document.getElementById('booking-company') as HTMLInputElement, {
    target: { value: 'Industrias Norte S.L.' },
  })
  fireEvent.change(document.getElementById('booking-companySize') as HTMLSelectElement, {
    target: { value: '51_150' },
  })
  fireEvent.change(document.getElementById('booking-environment') as HTMLSelectElement, {
    target: { value: 'm365' },
  })
  fireEvent.change(document.getElementById('booking-primaryNeed') as HTMLSelectElement, {
    target: { value: 'dlp_audit' },
  })
  fireEvent.click(document.querySelector('.booking-submit') as HTMLElement)
}

describe('landing units', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('falls back to Spanish when localStorage cannot be read at all', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    await renderLanding()
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(es.hero.headline)
    expect(document.documentElement.lang).toBe('es')
  })

  it('free mode renders no duration selector and still posts hours: 1', async () => {
    await renderLanding({ billingEnabled: false, availability: true })
    expect(screen.queryByRole('group', { name: 'Duration' })).toBeNull()
    expect(screen.queryByRole('button', { name: '2h' })).toBeNull()
    expect(document.querySelector('.duration-group')).toBeNull()
  })

  it('free mode booking request keeps the hours field', async () => {
    const { fetchMock } = await renderLanding({ billingEnabled: false, availability: true })
    await fillAndSubmit()
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/api/bookings'),
        expect.anything()
      )
    )
    expect(bookingBody(fetchMock)['hours']).toBe(1)
  })

  it('paid mode keeps the whole-hour selector', async () => {
    await renderLanding({ billingEnabled: true })
    expect(document.querySelector('.duration-group')).not.toBeNull()
    for (const hours of [1, 2, 3, 4]) {
      expect(screen.getByRole('button', { name: `${hours}h` })).toBeInTheDocument()
    }
    expect(screen.queryByRole('button', { name: '5h' })).toBeNull()
  })

  it('keeps one h1 and a continuous heading hierarchy', async () => {
    const { container } = await renderLanding({ billingEnabled: true })
    // One h1; one h2 per section (services, pricing, proof, about, booking,
    // faq, contact); h3 for 2 capabilities + 3 examples + 2 pricing cards +
    // 1 pricing callout + 3 proof pillars = 11.
    expect(container.querySelectorAll('h1')).toHaveLength(1)
    expect(container.querySelectorAll('h2')).toHaveLength(7)
    expect(container.querySelectorAll('h3')).toHaveLength(11)
    expect(container.querySelectorAll('h4, h5, h6')).toHaveLength(0)
  })

  it('the contact section carries the B2B corporate email copy in both locales', async () => {
    const enPage = await renderLanding({ billingEnabled: true, locale: 'en' })
    expect(contactParts(enPage.container)).toEqual([
      en.contact.title,
      en.contact.body,
      en.contact.cta,
    ])

    cleanup()
    localStorage.setItem('rexi-locale', 'es')
    const esPage = await renderLanding({ billingEnabled: true })
    expect(contactParts(esPage.container)).toEqual([
      es.contact.title,
      es.contact.body,
      es.contact.cta,
    ])
  })
})
