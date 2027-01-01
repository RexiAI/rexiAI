import { toSafeHttpsUrl } from '../domain/quizValidation'
import type { Locale } from '../i18n/dictionary'
import { useI18n } from '../i18n/I18nContext'

import { BookingIntro } from './BookingIntro'

const DEFAULT_CAL_DIRECT_URL = 'https://cal.com/daniel-bueno-pacheco'

function resolveCalDirectUrl(): string {
  return toSafeHttpsUrl(import.meta.env.VITE_CALENDAR_DIRECT_URL) ?? DEFAULT_CAL_DIRECT_URL
}

const CTA_COPY = {
  es: {
    title: 'Empieza con el diagnóstico de 2 minutos',
    body: 'Completa el diagnóstico gratuito de exposición de datos y DLP (Microsoft 365, Google Workspace e IA) para obtener tu índice de exposición, las claves de tu diagnóstico y reservar tu sesión en Cal.com.',
    primary: 'Hacer diagnóstico gratuito',
    secondary: 'Agendar directamente en Cal.com',
  },
  en: {
    title: 'Start with the 2-minute diagnostic',
    body: 'Complete the free DLP and data-exposure diagnostic (Microsoft 365, Google Workspace & AI controls) to get your exposure score, key diagnostic points, and book your session on Cal.com.',
    primary: 'Start diagnostic quiz',
    secondary: 'Book directly on Cal.com',
  },
} as const

function BookingCtaActions({ primary, secondary }: { primary: string; secondary: string }) {
  return (
    <div className="booking-cta-card__actions">
      <a href="/quiz" className="booking-cta-card__primary">
        {primary}
      </a>
      <a
        href={resolveCalDirectUrl()}
        className="booking-cta-card__secondary"
        target="_blank"
        rel="noopener noreferrer"
      >
        {secondary}
      </a>
    </div>
  )
}

function BookingCtaCard({ locale }: { locale: Locale }) {
  const copy = CTA_COPY[locale]
  return (
    <div className="booking-cta-card">
      <p className="booking-cta-card__title">{copy.title}</p>
      <p className="booking-cta-card__body">{copy.body}</p>
      <BookingCtaActions primary={copy.primary} secondary={copy.secondary} />
    </div>
  )
}

export function BookingSection() {
  const { dict, locale } = useI18n()
  return (
    <section id="booking" className="booking">
      <div>
        <h2 className="booking__title">{dict.booking.title}</h2>
        <BookingIntro />
      </div>
      <BookingCtaCard locale={locale} />
    </section>
  )
}
