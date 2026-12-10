import { useEffect } from 'react'

import { Footer } from '../components/Footer'
import { LegalPageNav } from '../components/LegalPageNav'
import { SkipLink } from '../components/SkipLink'
import { LEGAL_ENTITY, legalNotice } from '../content/legalNotice'
import { useI18n } from '../i18n/I18nContext'

import './Privacy.css'

export function LegalNotice() {
  const { locale } = useI18n()
  const doc = legalNotice[locale]

  useEffect(() => {
    document.title = `${doc.title} · RexiAI`
    return () => {
      document.title = 'RexiAI'
    }
  }, [doc.title])

  return (
    <div className="privacy">
      <SkipLink />
      <LegalPageNav />

      <main id="main" className="privacy__main">
        <h1 className="privacy__title">{doc.title}</h1>
        <section className="privacy__section">
          <h2 className="privacy__heading">{doc.identityHeading}</h2>
          <dl className="privacy__text">
            <dt>{doc.labels.holder}</dt>
            <dd>{doc.holderValue}</dd>
            <dt>{doc.labels.nif}</dt>
            <dd>{LEGAL_ENTITY.nif}</dd>
            <dt>{doc.labels.address}</dt>
            <dd>{LEGAL_ENTITY.address}</dd>
            <dt>{doc.labels.contact}</dt>
            <dd>
              <a href={`mailto:${LEGAL_ENTITY.email}`}>{LEGAL_ENTITY.email}</a>
            </dd>
          </dl>
        </section>
        {doc.sections.map((section) => (
          <section key={section.id} className="privacy__section" id={section.id}>
            <h2 className="privacy__heading">{section.heading}</h2>
            {section.paragraphs.map((text, i) => (
              <p key={`p-${i}`} className="privacy__text">
                {text}
              </p>
            ))}
          </section>
        ))}
        <a className="privacy__back" href="/">
          ← {doc.backHome}
        </a>
      </main>

      <Footer />
    </div>
  )
}
