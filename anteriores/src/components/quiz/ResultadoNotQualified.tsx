import { LEGAL_ENTITY } from '../../content/legalEntity'
import type { DisqualifyReason } from '../../domain/quizScoring'
import type { StoredQuizResult } from '../../domain/quizStorage'
import { useI18n } from '../../i18n/I18nContext'
import {
  resolveReasonText,
  RESULT_NOT_QUALIFIED_COPY,
  type ResultNotQualifiedCopy,
} from '../../i18n/resultNotQualifiedCopy'

import { ResultadoFollowUpForm } from './ResultadoFollowUpForm'
import { useNoEncajaFollowUp } from './useNoEncajaFollowUp'

interface ResultadoNotQualifiedProps {
  result: StoredQuizResult
  noEncajaWebhookUrl: string
}

function NotQualifiedHero({
  reason,
  badge,
  explanation,
}: {
  reason: DisqualifyReason
  badge: string
  explanation: { readonly heading: string; readonly body: string }
}) {
  return (
    <section className="resultado-hero" aria-labelledby="resultado-no-title" data-reason={reason}>
      <span className="resultado-badge resultado-badge--muted">{badge}</span>
      <h1 id="resultado-no-title" className="resultado-hero__title">
        {explanation.heading}
      </h1>
      <p className="resultado-hero__subtitle">{explanation.body}</p>
    </section>
  )
}

function PracticalStepsCard({ copy }: { copy: ResultNotQualifiedCopy }) {
  return (
    <section className="resultado-card" aria-labelledby="resultado-steps-title">
      <h2 id="resultado-steps-title" className="resultado-section-title">
        {copy.stepsTitle}
      </h2>
      <ol className="resultado-steps">
        {copy.steps.map((step) => (
          <li key={step} className="resultado-steps__item">
            {step}
          </li>
        ))}
      </ol>
    </section>
  )
}

function FollowUpConfirmation({ text }: { text: string }) {
  return (
    <p className="resultado-confirmation" role="status">
      {text}
    </p>
  )
}

function FollowUpError({ copy }: { copy: ResultNotQualifiedCopy }) {
  const mailto = `mailto:${LEGAL_ENTITY.email}?subject=${encodeURIComponent(copy.followUpMailSubject)}`
  return (
    <p className="quiz-field__error" role="alert">
      {copy.followUpErrorLead} <a href={mailto}>{LEGAL_ENTITY.email}</a>.
    </p>
  )
}

function FollowUpCard({
  result,
  noEncajaWebhookUrl,
  copy,
}: ResultadoNotQualifiedProps & { copy: ResultNotQualifiedCopy }) {
  const { submitted, failed, formProps } = useNoEncajaFollowUp(result, noEncajaWebhookUrl)
  return (
    <section className="resultado-card" aria-labelledby="resultado-followup-title">
      <h2 id="resultado-followup-title" className="resultado-section-title">
        {copy.followUpTitle}
      </h2>
      <p className="resultado-card__desc">{copy.followUpDesc}</p>
      {failed && <FollowUpError copy={copy} />}
      {submitted ? (
        <FollowUpConfirmation text={copy.followUpConfirmation} />
      ) : (
        <ResultadoFollowUpForm {...formProps} />
      )}
    </section>
  )
}

export function ResultadoNotQualified(props: ResultadoNotQualifiedProps) {
  const { locale } = useI18n()
  const copy = RESULT_NOT_QUALIFIED_COPY[locale]
  const explanation = resolveReasonText(props.result.disqualifyReason, locale)

  return (
    <div className="resultado-stack">
      <NotQualifiedHero
        reason={props.result.disqualifyReason}
        badge={copy.badge}
        explanation={explanation}
      />
      <PracticalStepsCard copy={copy} />
      <FollowUpCard {...props} copy={copy} />
    </div>
  )
}
