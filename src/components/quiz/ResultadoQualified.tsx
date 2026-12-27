import { buildCategories } from '../../domain/quizCategoryCopy'
import { evaluateQuiz, type ExposureCategory } from '../../domain/quizScoring'
import type { StoredQuizResult } from '../../domain/quizStorage'
import type { QuizLocale } from '../../domain/quizTypes'
import { useI18n } from '../../i18n/I18nContext'
import { RESULT_QUALIFIED_COPY, type ResultQualifiedCopy } from '../../i18n/resultCopy'

import { ResultMetrics } from './ResultadoMetrics'

export const DEFAULT_CALENDAR_EMBED_URL = 'https://cal.com/daniel-bueno-pacheco/30min?embed=true'
export const CALENDAR_PROMISE_COPY = RESULT_QUALIFIED_COPY.es.calendarPromise

interface ResultadoQualifiedProps {
  result: StoredQuizResult
  calendarUrl: string
  vslUrl: string | null
}

function verdictHeading(result: StoredQuizResult, copy: ResultQualifiedCopy): string {
  const name = result.contact?.nombre?.trim() ?? ''
  if (result.score >= 80) return copy.verdictCritical(name)
  if (result.score >= 60) return copy.verdictHigh(name)
  return copy.verdictMedium(name)
}

function riskBadgeText(score: number, copy: ResultQualifiedCopy): string {
  if (score >= 80) return copy.badgeCritical(score)
  if (score >= 60) return copy.badgeHigh(score)
  return copy.badgeMedium(score)
}

function localizedCategories(
  result: StoredQuizResult,
  locale: QuizLocale
): readonly ExposureCategory[] {
  if (!result.answers) return result.categories
  const evaluation = evaluateQuiz(result.answers, result.rol || 'yo', result.entorno_otro ?? '')
  return buildCategories(evaluation.factors, result.answers, result.entorno_otro ?? '', locale)
}

function CategoryCard({ category }: { category: ExposureCategory }) {
  return (
    <article className="resultado-category">
      <div className="resultado-category__head">
        <h3 className="resultado-category__name">{category.name}</h3>
        <span className={`resultado-pill resultado-pill--${category.level}`}>
          {category.score}/100
        </span>
      </div>
      <p className="resultado-category__summary">{category.summary}</p>
    </article>
  )
}

function ResultCategories({
  title,
  categories,
}: {
  title: string
  categories: readonly ExposureCategory[]
}) {
  return (
    <section className="resultado-card" aria-labelledby="resultado-categories-title">
      <h2 id="resultado-categories-title" className="resultado-section-title">
        {title}
      </h2>
      <div className="resultado-categories">
        {categories.map((cat) => (
          <CategoryCard key={cat.name} category={cat} />
        ))}
      </div>
    </section>
  )
}

function ResultVslSection({ vslUrl, copy }: { vslUrl: string; copy: ResultQualifiedCopy }) {
  return (
    <section className="resultado-card" aria-labelledby="resultado-vsl-title">
      <h2 id="resultado-vsl-title" className="resultado-section-title">
        {copy.vslTitle}
      </h2>
      <div className="resultado-embed resultado-embed--vsl">
        <iframe
          src={vslUrl}
          title={copy.vslIframeTitle}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </section>
  )
}

function ResultCalendarSection({
  calendarUrl,
  copy,
}: {
  calendarUrl: string
  copy: ResultQualifiedCopy
}) {
  return (
    <section className="resultado-card" aria-labelledby="resultado-calendar-title">
      <h2 id="resultado-calendar-title" className="resultado-section-title">
        {copy.calendarTitle}
      </h2>
      <p className="resultado-promise">{copy.calendarPromise}</p>
      <div className="resultado-embed resultado-embed--calendar">
        <iframe src={calendarUrl} title={copy.calendarIframeTitle} />
      </div>
    </section>
  )
}

function ResultHero({
  result,
  locale,
  copy,
}: {
  result: StoredQuizResult
  locale: QuizLocale
  copy: ResultQualifiedCopy
}) {
  return (
    <section className="resultado-hero" aria-labelledby="resultado-title">
      <span className="resultado-badge">{riskBadgeText(result.score, copy)}</span>
      <h1 id="resultado-title" className="resultado-hero__title">
        {verdictHeading(result, copy)}
      </h1>
      <p className="resultado-hero__subtitle">{copy.heroSubtitle}</p>
      <ResultMetrics result={result} locale={locale} />
    </section>
  )
}

export function ResultadoQualified({ result, calendarUrl, vslUrl }: ResultadoQualifiedProps) {
  const { locale } = useI18n()
  const copy = RESULT_QUALIFIED_COPY[locale]
  const categories = localizedCategories(result, locale)

  return (
    <div className="resultado-stack">
      <ResultHero result={result} locale={locale} copy={copy} />
      <ResultCategories title={copy.categoriesTitle} categories={categories} />
      {vslUrl && <ResultVslSection vslUrl={vslUrl} copy={copy} />}
      <ResultCalendarSection calendarUrl={calendarUrl} copy={copy} />
    </div>
  )
}
