import { useI18n } from '../i18n/I18nContext'

export function Faq() {
  const { dict } = useI18n()
  return (
    <section id="faq" className="faq">
      <h2 className="section-title">{dict.faq.title}</h2>
      <div className="faq__list">
        {dict.faq.items.map((item) => (
          <details key={item.id} className="faq__item" data-faq={item.id}>
            <summary className="faq__summary">{item.question}</summary>
            <p className="faq__answer">{item.answer}</p>
          </details>
        ))}
      </div>
      <a href="#booking" className="faq__cta">
        {dict.faq.cta}
      </a>
    </section>
  )
}
