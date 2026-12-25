import type { FormEvent } from 'react'

import type { ContactFormErrors, ContactFormValues } from '../../domain/quizValidation'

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
  return (
    <section className="quiz-card" aria-labelledby="quiz-contact-title">
      <div className="quiz-progress">
        <span className="quiz-progress__label">Último paso · Ver tu diagnóstico</span>
        <progress
          className="quiz-progress__bar"
          value={7}
          max={7}
          aria-label="Último paso del diagnóstico"
        />
      </div>

      <h1 id="quiz-contact-title" className="quiz-card__title">
        Recibe tu informe detallado y desbloquea tu puntuación ahora
      </h1>
      <p className="quiz-card__subtitle">
        Te mostramos al instante tus horas perdidas al año y las 4 áreas críticas de tu entorno.
      </p>

      <form className="quiz-form" onSubmit={onSubmit} noValidate>
        <QuizContactFields
          values={values}
          errors={errors}
          requiresPhone={requiresPhone}
          onChange={onChange}
        />

        <div className="quiz-form__actions">
          <button type="button" className="quiz-btn quiz-btn--ghost" onClick={onBack}>
            ← Volver
          </button>
          <button type="submit" className="quiz-btn quiz-btn--primary" disabled={submitting}>
            {submitting ? 'Calculando diagnóstico...' : 'Ver mi diagnóstico'}
          </button>
        </div>

        <p className="quiz-rgpd-notice">
          Responsable: RexiAI · Finalidad: preparar y enviarte tu diagnóstico · Puedes ejercer tus
          derechos según nuestra{' '}
          <a href="/privacidad" className="footer__link">
            Política de privacidad
          </a>
          .
        </p>
      </form>
    </section>
  )
}
