import type { Locale } from '../i18n/dictionary'
import { useI18n } from '../i18n/I18nContext'

import { BookingIntro } from './BookingIntro'

const CTA_COPY = {
  es: {
    title: 'Empieza con el diagnóstico de 2 minutos',
    body: 'Responde 5 preguntas breves para evaluar tu exposición DLP en Microsoft 365 o Google Workspace y reservar tu sesión técnica de diagnóstico.',
    primary: 'Hacer diagnóstico gratuito',
  },
  en: {
    title: 'Start with the 2-minute diagnostic',
    body: 'Answer 5 quick questions to assess your DLP exposure in Microsoft 365 or Google Workspace and book your technical diagnostic session.',
    primary: 'Start diagnostic quiz',
  },
} as const

function BookingCtaCard({ locale }: { locale: Locale }) {
  const copy = CTA_COPY[locale]
  return (
    <div className="booking-cta-card">
      <p className="booking-cta-card__title">{copy.title}</p>
      <p className="booking-cta-card__body">{copy.body}</p>
      <div className="booking-cta-card__actions">
        <a href="/quiz" className="booking-cta-card__primary">
          {copy.primary}
        </a>
      </div>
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
