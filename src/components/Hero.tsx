import { resolveHeroEyebrow } from '../domain/regionalCopy'
import { useSiteConfig } from '../hooks/useSiteConfig'
import { useI18n } from '../i18n/I18nContext'

export function Hero() {
  const { dict, locale } = useI18n()
  const { country } = useSiteConfig()
  const eyebrow = resolveHeroEyebrow(locale, country, dict.hero.eyebrow)

  return (
    <section id="hero" className="hero">
      <p className="hero-eyebrow">{eyebrow}</p>
      <h1 className="hero-title">{dict.hero.headline}</h1>
      <p className="hero-subtext">{dict.hero.subtext}</p>
      <div className="hero-ctas">
        <a href="/quiz" className="hero-cta--primary">
          {dict.hero.ctaBooking}
        </a>
        <a href="#services" className="hero-cta--secondary">
          {dict.hero.ctaServices}
        </a>
      </div>
      <p className="hero-proof">{dict.hero.proof}</p>
    </section>
  )
}
