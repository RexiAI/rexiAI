import { readCookieConsent, saveCookieConsent, type ConsentDecision } from '../domain/cookieConsent'

import { bootPixel } from './pixel'

export const CONSENT_BANNER_ID = 'funnel-consent'

const COPY_TEXT =
  'Usamos cookies analíticas y de medición publicitaria. Puedes aceptarlas o rechazarlas.'

function makeButton(label: string, className: string, onClick: () => void): HTMLButtonElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = className
  button.textContent = label
  button.addEventListener('click', onClick)
  return button
}

function decide(decision: ConsentDecision, banner: HTMLElement): void {
  saveCookieConsent(decision)
  banner.remove()
  document.body.classList.remove('funnel-consent-open')
  if (decision === 'accepted') {
    bootPixel()
  }
}

function buildBanner(): HTMLElement {
  const banner = document.createElement('div')
  banner.id = CONSENT_BANNER_ID
  banner.className = 'consent-banner'
  banner.setAttribute('role', 'dialog')
  banner.setAttribute('aria-modal', 'false')
  banner.setAttribute('aria-live', 'polite')
  banner.setAttribute('aria-label', 'Preferencias de cookies')

  const text = document.createElement('p')
  text.className = 'consent-banner__text'
  text.textContent = COPY_TEXT

  const actions = document.createElement('div')
  actions.className = 'consent-banner__actions'
  actions.append(
    makeButton('Rechazar', 'consent-banner__btn', () => decide('rejected', banner)),
    makeButton('Aceptar', 'consent-banner__btn consent-banner__btn--accept', () =>
      decide('accepted', banner)
    )
  )
  banner.append(text, actions)
  return banner
}

export function mountConsentBanner(): void {
  if (typeof document === 'undefined') {
    return
  }
  if (readCookieConsent() !== null || document.getElementById(CONSENT_BANNER_ID)) {
    return
  }
  document.body.appendChild(buildBanner())
  document.body.classList.add('funnel-consent-open')
}
