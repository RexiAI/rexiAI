import { useEffect, useState } from 'react'

import {
  CONSENT_CHANGE_EVENT,
  readCookieConsent,
  saveCookieConsent,
  type ConsentDecision,
  type ConsentStatus,
} from '../domain/cookieConsent'
import { loadMetaPixel } from '../domain/metaPixelLoader'
import { useI18n } from '../i18n/I18nContext'

import './CookieConsentBanner.css'

const COPY = {
  es: {
    region: 'Preferencias de cookies',
    title: 'Usamos cookies analíticas y de medición publicitaria',
    body: 'Con tu permiso usamos Meta Pixel (cookies analíticas y publicitarias) para entender cómo usas la web y medir nuestras campañas. Puedes aceptarlas o rechazarlas en cualquier momento.',
    policyLink: 'Política de Privacidad',
    policyHref: '/privacy',
    reject: 'Rechazar',
    accept: 'Aceptar',
  },
  en: {
    region: 'Cookie preferences',
    title: 'We use analytics and advertising measurement cookies',
    body: 'With your permission, we use Meta Pixel (analytics and marketing cookies) to understand how you use the site and measure our campaigns. You can accept or reject them at any time.',
    policyLink: 'Privacy Policy',
    policyHref: '/privacy',
    reject: 'Reject',
    accept: 'Accept',
  },
} as const

function useConsentState() {
  const [consent, setConsent] = useState<ConsentStatus>(() => readCookieConsent())
  useEffect(() => {
    if (consent === 'accepted') loadMetaPixel()
  }, [consent])
  useEffect(() => {
    const sync = () => setConsent(readCookieConsent())
    window.addEventListener(CONSENT_CHANGE_EVENT, sync)
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, sync)
  }, [])
  return {
    consent,
    choose: (decision: ConsentDecision) => {
      saveCookieConsent(decision)
      setConsent(decision)
    },
  }
}

function ConsentBannerActions({
  rejectLabel,
  acceptLabel,
  onChoose,
}: {
  rejectLabel: string
  acceptLabel: string
  onChoose: (decision: ConsentDecision) => void
}) {
  return (
    <div className="cookie-banner__actions">
      <button
        type="button"
        className="cookie-banner__btn cookie-banner__btn--reject"
        onClick={() => onChoose('rejected')}
      >
        {rejectLabel}
      </button>
      <button
        type="button"
        className="cookie-banner__btn cookie-banner__btn--accept"
        onClick={() => onChoose('accepted')}
      >
        {acceptLabel}
      </button>
    </div>
  )
}

export function CookieConsentBanner() {
  const { locale } = useI18n()
  const { consent, choose } = useConsentState()
  if (consent !== null) return null
  const text = COPY[locale]
  return (
    <aside className="cookie-banner" role="region" aria-label={text.region}>
      <p className="cookie-banner__title">{text.title}</p>
      <p className="cookie-banner__body">
        {text.body}{' '}
        <a href={text.policyHref} className="cookie-banner__link">
          {text.policyLink}
        </a>
      </p>
      <ConsentBannerActions rejectLabel={text.reject} acceptLabel={text.accept} onChoose={choose} />
    </aside>
  )
}
