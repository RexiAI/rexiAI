import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { fold, renderLanding, section } from './landing-harness'

describe('AC-038-01: Align #booking CTA copy (ES/EN) with the DLP diagnostic in /quiz', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('AC-038-01 — Spanish #booking CTA copy aligns with DLP diagnostic and drops obsolete manual-hours text', async () => {
    const { container } = await renderLanding({ locale: 'es' })
    const booking = section(container, 'booking')
    const body = booking.querySelector('.booking-cta-card__body')?.textContent ?? ''
    const foldedBody = fold(body)
    const foldedBooking = fold(booking.textContent ?? '')

    expect(foldedBody).toContain('dlp')
    expect(foldedBody).toMatch(/exposicion|fuga de datos/)
    expect(foldedBody).toMatch(/cal\.com|sesion/)
    expect(foldedBooking).not.toContain('horas manuales')
    expect(foldedBooking).not.toContain('4 areas')
  })

  it('AC-038-02 — English #booking CTA copy aligns with DLP diagnostic and drops obsolete manual-hours text', async () => {
    const { container } = await renderLanding({ locale: 'en' })
    const booking = section(container, 'booking')
    const body = booking.querySelector('.booking-cta-card__body')?.textContent ?? ''
    const foldedBody = fold(body)
    const foldedBooking = fold(booking.textContent ?? '')

    expect(foldedBody).toContain('dlp')
    expect(foldedBody).toMatch(/exposure|data/)
    expect(foldedBody).toContain('cal.com')
    expect(foldedBooking).not.toContain('manual hours')
    expect(foldedBooking).not.toContain('4 exposure areas')
  })

  it('AC-038-03 — #booking preserves /quiz primary CTA and configurable Cal.com secondary CTA', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      const booking = section(container, 'booking')

      expect(booking.querySelector('a.booking-cta-card__primary')?.getAttribute('href')).toBe(
        '/quiz'
      )
      expect(booking.querySelector('a.booking-cta-card__secondary')?.getAttribute('href')).toBe(
        'https://cal.com/daniel-bueno-pacheco'
      )
      expect(booking.querySelector('.booking-widget')).toBeNull()
      cleanup()
      vi.unstubAllGlobals()
    }

    vi.stubEnv('VITE_CALENDAR_DIRECT_URL', 'https://cal.com/custom-team/30min')
    localStorage.clear()
    const { container } = await renderLanding({ locale: 'es' })
    const booking = section(container, 'booking')
    expect(booking.querySelector('a.booking-cta-card__secondary')?.getAttribute('href')).toBe(
      'https://cal.com/custom-team/30min'
    )
    expect(booking.querySelector('.booking-widget')).toBeNull()
  })
})
