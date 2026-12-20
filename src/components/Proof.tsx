import { useI18n } from '../i18n/I18nContext'

export function Proof() {
  const { dict } = useI18n()
  return (
    <section id="proof" className="proof">
      <h2 className="section-title">{dict.proof.title}</h2>
      <ol className="proof__list">
        {dict.proof.pillars.map((pillar) => (
          <li key={pillar.id} className="proof__pillar" data-pillar={pillar.id}>
            <h3 className="proof__pillar-title">{pillar.title}</h3>
            <p className="proof__pillar-body">{pillar.body}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
