import type { Dictionary } from '../i18n/dictionary'
import { useI18n } from '../i18n/I18nContext'

type Capability = Dictionary['services']['capabilities'][number]
type ServiceExample = Dictionary['services']['examples'][number]

function CapabilityCard({
  capability,
  labels,
}: {
  capability: Capability
  labels: { whatItSolves: string; deliverable: string; backing: string }
}) {
  return (
    <article className="capability-card" data-capability={capability.id}>
      <h3 className="capability-card__title">{capability.title}</h3>
      <div className="capability-card__block">
        <p className="capability-card__label">{labels.whatItSolves}</p>
        <p className="capability-card__text">{capability.whatItSolves}</p>
      </div>
      <div className="capability-card__block">
        <p className="capability-card__label">{labels.deliverable}</p>
        <p className="capability-card__text">{capability.deliverable}</p>
      </div>
      <div className="capability-card__backing">
        <p className="capability-card__label">{labels.backing}</p>
        <p>{capability.backing}</p>
      </div>
    </article>
  )
}

function ExampleRow({
  example,
  beforeLabel,
  afterLabel,
}: {
  example: ServiceExample
  beforeLabel: string
  afterLabel: string
}) {
  return (
    <li className="example-row" data-example={example.id}>
      <h3 className="example-row__trade">{example.trade}</h3>
      <p className="example-row__pair">
        <span className="example-row__cell example-row__cell--before">
          <span className="example-row__label">{beforeLabel}</span>
          <span className="example-row__text">{example.before}</span>
        </span>
        <span className="example-row__arrow" aria-hidden="true">
          →
        </span>
        <span className="example-row__cell example-row__cell--after">
          <span className="example-row__label">{afterLabel}</span>
          <span className="example-row__text">{example.after}</span>
        </span>
      </p>
    </li>
  )
}

function CapabilitiesGrid({ services }: { services: Dictionary['services'] }) {
  const labels = {
    whatItSolves: services.whatItSolvesLabel,
    deliverable: services.deliverableLabel,
    backing: services.backingLabel,
  }
  return (
    <div className="capabilities-grid">
      {services.capabilities.map((capability) => (
        <CapabilityCard key={capability.id} capability={capability} labels={labels} />
      ))}
    </div>
  )
}

export function Services() {
  const { services } = useI18n().dict
  return (
    <section id="services" className="services">
      <h2 className="section-title">{services.title}</h2>
      <p className="services__subtitle">{services.subtitle}</p>
      <CapabilitiesGrid services={services} />
      <ol className="examples">
        {services.examples.map((example) => (
          <ExampleRow
            key={example.id}
            example={example}
            beforeLabel={services.beforeLabel}
            afterLabel={services.afterLabel}
          />
        ))}
      </ol>
    </section>
  )
}
