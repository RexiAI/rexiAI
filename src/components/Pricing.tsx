import { useI18n } from '../i18n/I18nContext'

export function Pricing() {
  const { dict } = useI18n()
  const { diagnostic, implementation, callout } = dict.pricing
  return (
    <section id="pricing" className="pricing">
      <h2 className="section-title">{dict.pricing.title}</h2>
      <p className="pricing__intro">{dict.pricing.intro}</p>
      <div className="pricing-block">
        <div className="pricing-cell pricing-cell--featured">
          <span className="pricing__badge">{diagnostic.tag}</span>
          <h3 className="pricing__label">{diagnostic.label}</h3>
          <p className="pricing__figure">{diagnostic.figure}</p>
          <p className="pricing__scope">{diagnostic.scope}</p>
          <p className="pricing__note">{diagnostic.note}</p>
          <a href="#booking" className="pricing__cta pricing__cta--primary">
            {diagnostic.cta}
          </a>
        </div>
        <div className="pricing-cell">
          <span className="pricing__badge">{implementation.tag}</span>
          <h3 className="pricing__label">{implementation.label}</h3>
          <p className="pricing__figure">{implementation.figure}</p>
          <p className="pricing__scope">{implementation.scope}</p>
          <p className="pricing__note">{implementation.note}</p>
          <a href="#booking" className="pricing__cta pricing__cta--secondary">
            {implementation.cta}
          </a>
        </div>
      </div>
      <aside className="pricing__callout">
        <h3 className="pricing__callout-title">{callout.title}</h3>
        <p className="pricing__callout-body">{callout.body}</p>
      </aside>
    </section>
  )
}
