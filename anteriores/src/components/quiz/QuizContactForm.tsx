import type { FormEvent } from 'react'

import type { ContactFormErrors, ContactFormValues } from '../../domain/quizValidation'
import { useI18n } from '../../i18n/I18nContext'
import { QUIZ_COPY } from '../../i18n/quizCopy'

import { QuizContactFields } from './QuizContactFields'

interface QuizContactFormProps {
  values: ContactFormValues
  errors: ContactFormErrors
  requiresPhone: boolean
  submitting: boolean
  onChange: (patch: Partial<ContactFormValues>) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onBack: () => void
}

export function QuizContactForm({
  values,
  errors,
  requiresPhone,
  submitting,
  onChange,
  onSubmit,
  onBack,
}: QuizContactFormProps) {
  const { locale } = useI18n()
  const copy = QUIZ_COPY[locale]

  return (
    <section className="quiz-card" aria-labelledby="quiz-contact-title">
      <h1 id="quiz-contact-title" className="quiz-card__title">
        {copy.contactTitle}
      </h1>
      <p className="quiz-card__subtitle">{copy.contactSubtitle}</p>

      <form className="quiz-form" onSubmit={onSubmit} noValidate>
        <QuizContactFields
          values={values}
          errors={errors}
          requiresPhone={requiresPhone}
          onChange={onChange}
        />

        <div className="quiz-form__actions">
          <button type="button" className="quiz-btn quiz-btn--ghost" onClick={onBack}>
            {copy.backBtn}
          </button>
          <button type="submit" className="quiz-btn quiz-btn--primary" disabled={submitting}>
            {submitting ? copy.submittingBtn : copy.submitBtn}
          </button>
        </div>

        <p className="quiz-rgpd-notice">
          {copy.rgpdLead}{' '}
          <a href="/privacy" className="quiz-rgpd-notice__link">
            {copy.rgpdLink}
          </a>
          .
        </p>
      </form>
    </section>
  )
}
