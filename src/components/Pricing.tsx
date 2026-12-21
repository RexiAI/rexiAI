import { useI18n } from '../i18n/I18nContext'

interface PricingCellProps {
  tier: {
    tag: string
    label: string
    figure: string
    scope: string
    note: string
    cta: string
    recommended?: string
  }
  featured: boolean
}

function PricingCell({ tier, featured }: PricingCellProps) {
  const variant = featured ? 'primary' : 'secondary'
  return (
    <div className={featured ? 'pricing-cell pricing-cell--featured' : 'pricing-cell'}>
      {tier.recommended && <p className="pricing__recommended">{tier.recommended}</p>}
      <span className="pricing__badge">{tier.tag}</span>
      <h3 className="pricing__label">{tier.label}</h3>
      <p className="pricing__figure">{tier.figure}</p>
      <p className="pricing__scope">{tier.scope}</p>
      <p className="pricing__note">{tier.note}</p>
      <a href="#booking" className={`pricing__cta pricing__cta--${variant}`}>
        {tier.cta}
      </a>
    </div>
  )
}

export function Pricing() {
  const { dict } = useI18n()
  const { diagnostic, implementation, callout } = dict.pricing
  return (
    <section id="pricing" className="pricing">
      <h2 className="section-title">{dict.pricing.title}</h2>
      <p className="pricing__intro">{dict.pricing.intro}</p>
      <div className="pricing-block">
        <PricingCell tier={diagnostic} featured />
        <PricingCell tier={implementation} featured={false} />
      </div>
      <aside className="pricing__callout">
        <h3 className="pricing__callout-title">{callout.title}</h3>
        <p className="pricing__callout-body">{callout.body}</p>
      </aside>
    </section>
  )
}
