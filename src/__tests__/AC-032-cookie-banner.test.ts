import { readFileSync } from 'node:fs'
import path from 'node:path'

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { CookieConsentBanner } from '../components/CookieConsentBanner'
import { Footer } from '../components/Footer'
import { QuizFooter } from '../components/quiz/QuizFooter'
import { ANALYTICS_PARAGRAPHS } from '../content/analyticsDisclosure'
import {
  clearCookieConsent,
  CONSENT_CHANGE_EVENT,
  CONSENT_STORAGE_KEY,
  saveCookieConsent,
} from '../domain/cookieConsent'
import * as metaPixelLoader from '../domain/metaPixelLoader'
import { I18nProvider } from '../i18n/I18nContext'

function renderWithLocale(locale: 'es' | 'en', node: ReturnType<typeof createElement>) {
  localStorage.setItem('rexi-locale', locale)
  return render(createElement(I18nProvider, null, node))
}

describe('AC-032-01 — Cookie consent banner copy (ES/EN) & bilingual footer revocation', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('AC-032-01: default Spanish banner displays updated analytics copy with outline/solid equal buttons', () => {
    renderWithLocale('es', createElement(CookieConsentBanner))

    expect(screen.getByRole('region', { name: 'Preferencias de cookies' })).toBeInTheDocument()
    expect(
      screen.getByText('Usamos cookies analíticas y de medición publicitaria')
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Con tu permiso usamos Meta Pixel \(cookies analíticas y publicitarias\)/)
    ).toHaveTextContent(
      'Con tu permiso usamos Meta Pixel (cookies analíticas y publicitarias) para entender cómo usas la web y medir nuestras campañas. Puedes aceptarlas o rechazarlas en cualquier momento.'
    )

    const link = screen.getByRole('link', { name: 'Política de Privacidad' })
    expect(link).toHaveAttribute('href', '/privacy')

    const rejectBtn = screen.getByRole('button', { name: 'Rechazar' })
    const acceptBtn = screen.getByRole('button', { name: 'Aceptar' })
    expect(rejectBtn).toHaveClass('cookie-banner__btn', 'cookie-banner__btn--reject')
    expect(acceptBtn).toHaveClass('cookie-banner__btn', 'cookie-banner__btn--accept')

    const css = readFileSync(
      path.resolve(process.cwd(), 'src/components/CookieConsentBanner.css'),
      'utf8'
    )
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(css).toContain('min-height: 44px')
    expect(css).toContain('background: var(--color-white)')
    expect(css).toContain('border: 1px solid var(--color-accent-border)')
    expect(css).toContain('background: var(--color-accent)')
  })

  it('AC-032-02: English banner displays matching EN analytics copy and canonical /privacy link', () => {
    renderWithLocale('en', createElement(CookieConsentBanner))

    expect(screen.getByRole('region', { name: 'Cookie preferences' })).toBeInTheDocument()
    expect(
      screen.getByText('We use analytics and advertising measurement cookies')
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        /With your permission, we use Meta Pixel \(analytics and marketing cookies\)/
      )
    ).toHaveTextContent(
      'With your permission, we use Meta Pixel (analytics and marketing cookies) to understand how you use the site and measure our campaigns. You can accept or reject them at any time.'
    )
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy')
    expect(screen.getByRole('button', { name: 'Reject' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Accept' })).toBeInTheDocument()
  })

  it('AC-032-03: Meta Pixel stays blocked before consent and after rejection, signals revoke/grant once loaded, and loads only after acceptance', () => {
    const loadSpy = vi.spyOn(metaPixelLoader, 'loadMetaPixel').mockImplementation(() => true)
    const fbqSpy = vi.fn()
    const win = window as Window & { fbq?: unknown; __rexiMetaPixelLoaded?: boolean }
    win.fbq = fbqSpy

    renderWithLocale('es', createElement(CookieConsentBanner))
    expect(loadSpy).not.toHaveBeenCalled()
    expect(document.querySelector('script[src*="connect.facebook.net"]')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Rechazar' }))
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBe('rejected')
    expect(screen.queryByRole('region', { name: 'Preferencias de cookies' })).toBeNull()
    expect(loadSpy).not.toHaveBeenCalled()
    expect(fbqSpy).not.toHaveBeenCalled()

    // Once Meta Pixel has been loaded in-session, revoking and re-granting emit fbq('consent', ...).
    win.__rexiMetaPixelLoaded = true
    cleanup()
    clearCookieConsent()
    expect(fbqSpy).toHaveBeenLastCalledWith('consent', 'revoke')
    renderWithLocale('es', createElement(CookieConsentBanner))
    fireEvent.click(screen.getByRole('button', { name: 'Aceptar' }))
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBe('accepted')
    expect(screen.queryByRole('region', { name: 'Preferencias de cookies' })).toBeNull()
    expect(loadSpy).toHaveBeenCalledTimes(1)
    expect(fbqSpy).toHaveBeenLastCalledWith('consent', 'grant')
    delete win.fbq
    delete win.__rexiMetaPixelLoaded
  })

  it('AC-032-04: Footer trigger revokes consent and reopens the banner in ES and EN while preserving 2 anchor links', () => {
    const eventSpy = vi.fn()
    window.addEventListener(CONSENT_CHANGE_EVENT, eventSpy)

    saveCookieConsent('accepted')
    const { container } = renderWithLocale(
      'es',
      createElement('div', null, createElement(Footer), createElement(CookieConsentBanner))
    )
    expect(screen.queryByRole('region', { name: 'Preferencias de cookies' })).toBeNull()
    expect(container.querySelectorAll('footer a.footer__link')).toHaveLength(2)

    fireEvent.click(screen.getByRole('button', { name: 'Preferencias de cookies' }))
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBeNull()
    expect(eventSpy).toHaveBeenCalled()
    expect(screen.getByRole('region', { name: 'Preferencias de cookies' })).toBeInTheDocument()

    cleanup()
    saveCookieConsent('accepted')
    const enRender = renderWithLocale(
      'en',
      createElement('div', null, createElement(Footer), createElement(CookieConsentBanner))
    )
    expect(enRender.container.querySelectorAll('footer a.footer__link')).toHaveLength(2)
    fireEvent.click(screen.getByRole('button', { name: 'Cookie preferences' }))
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBeNull()
    expect(screen.getByRole('region', { name: 'Cookie preferences' })).toBeInTheDocument()

    window.removeEventListener(CONSENT_CHANGE_EVENT, eventSpy)
  })

  it('AC-032-05: QuizFooter is fully bilingual with canonical hrefs and privacy disclosure stays dash-free', () => {
    saveCookieConsent('rejected')
    renderWithLocale(
      'es',
      createElement('div', null, createElement(QuizFooter), createElement(CookieConsentBanner))
    )
    expect(screen.getByRole('link', { name: 'Política de privacidad' })).toHaveAttribute(
      'href',
      '/privacy'
    )
    expect(screen.getByRole('link', { name: 'Aviso legal' })).toHaveAttribute('href', '/legal')
    fireEvent.click(screen.getByRole('button', { name: 'Preferencias de cookies' }))
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBeNull()
    expect(screen.getByRole('region', { name: 'Preferencias de cookies' })).toBeInTheDocument()

    cleanup()
    saveCookieConsent('rejected')
    renderWithLocale(
      'en',
      createElement('div', null, createElement(QuizFooter), createElement(CookieConsentBanner))
    )
    expect(screen.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', '/privacy')
    expect(screen.getByRole('link', { name: 'Legal notice' })).toHaveAttribute('href', '/legal')
    expect(screen.getByRole('button', { name: 'Cookie preferences' })).toBeInTheDocument()

    const disclosureText = JSON.stringify(ANALYTICS_PARAGRAPHS)
    expect(disclosureText).toContain('Meta Platforms Ireland Ltd.')
    expect(disclosureText).toContain('Vercel Web Analytics')
    expect(disclosureText).toContain('6.1.f')
    expect(disclosureText).not.toMatch(/[\u2013\u2014]/)
  })
})
