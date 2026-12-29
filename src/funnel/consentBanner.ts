import { readCookieConsent, saveCookieConsent, type ConsentDecision } from '../domain/cookieConsent'
import type { Locale } from '../i18n/dictionary'
import { QUIZ_MESSAGES } from '../i18n/quizMessages'

import { bootPixel } from './pixel'

export const CONSENT_BANNER_ID = 'funnel-consent'

function makeButton(
  label: string,
  className: string,
  roleKey: 'reject' | 'accept',
  onClick: () => void
): HTMLButtonElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = className
  button.dataset.consentAction = roleKey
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

function buildBanner(locale: Locale): HTMLElement {
  const copy = QUIZ_MESSAGES[locale].consent
  const banner = document.createElement('div')
  banner.id = CONSENT_BANNER_ID
  banner.className = 'consent-banner'
  banner.setAttribute('role', 'dialog')
  banner.setAttribute('aria-modal', 'false')
  banner.setAttribute('aria-live', 'polite')
  banner.setAttribute('aria-label', copy.ariaLabel)

  const text = document.createElement('p')
  text.className = 'consent-banner__text'
  text.textContent = copy.text

  const actions = document.createElement('div')
  actions.className = 'consent-banner__actions'
  actions.append(
    makeButton(copy.rejectLabel, 'consent-banner__btn', 'reject', () => decide('rejected', banner)),
    makeButton(copy.acceptLabel, 'consent-banner__btn consent-banner__btn--accept', 'accept', () =>
      decide('accepted', banner)
    )
  )
  banner.append(text, actions)
  return banner
}

export function updateConsentBannerLocale(locale: Locale): void {
  if (typeof document === 'undefined') {
    return
  }
  const banner = document.getElementById(CONSENT_BANNER_ID)
  if (!banner) {
    return
  }
  const copy = QUIZ_MESSAGES[locale].consent
  banner.setAttribute('aria-label', copy.ariaLabel)
  const text = banner.querySelector<HTMLElement>('.consent-banner__text')
  if (text) {
    text.textContent = copy.text
  }
  const reject = banner.querySelector<HTMLButtonElement>('[data-consent-action="reject"]')
  if (reject) {
    reject.textContent = copy.rejectLabel
  }
  const accept = banner.querySelector<HTMLButtonElement>('[data-consent-action="accept"]')
  if (accept) {
    accept.textContent = copy.acceptLabel
  }
}

export function mountConsentBanner(locale: Locale = 'es'): void {
  if (typeof document === 'undefined') {
    return
  }
  if (readCookieConsent() !== null || document.getElementById(CONSENT_BANNER_ID)) {
    return
  }
  document.body.appendChild(buildBanner(locale))
  document.body.classList.add('funnel-consent-open')
}
