import { formatEuroAmount } from '../../domain/quizFormat'
import type { StoredQuizResult } from '../../domain/quizStorage'
import type { QuizLocale } from '../../domain/quizTypes'
import { RESULT_QUALIFIED_COPY } from '../../i18n/resultCopy'

export function ResultMetrics({
  result,
  locale,
}: {
  result: StoredQuizResult
  locale: QuizLocale
}) {
  const copy = RESULT_QUALIFIED_COPY[locale]
  const weeklyHours = Math.round((result.horasAnuales / 48) * 10) / 10
  const weeklyLabel =
    locale === 'es' ? weeklyHours.toString().replace('.', ',') : weeklyHours.toString()

  return (
    <div className="resultado-metrics">
      <div className="resultado-metric resultado-metric--highlight">
        <span className="resultado-metric__value">{formatEuroAmount(result.costeOportunidad)}</span>
        <span className="resultado-metric__label">{copy.metricCostLabel(weeklyLabel)}</span>
      </div>
      <div className="resultado-metric">
        <span className="resultado-metric__value">{result.horasAnuales}</span>
        <span className="resultado-metric__label">{copy.metricHoursLabel(weeklyLabel)}</span>
      </div>
      <div className="resultado-metric">
        <span className="resultado-metric__value">{result.diasLaborablesAnuales}</span>
        <span className="resultado-metric__label">{copy.metricDaysLabel}</span>
      </div>
      <div className="resultado-metric">
        <span className="resultado-metric__value">{result.score}/100</span>
        <span className="resultado-metric__label">{copy.metricScoreLabel}</span>
      </div>
    </div>
  )
}
