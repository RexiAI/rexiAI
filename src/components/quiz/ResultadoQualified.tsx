import type { ExposureCategory } from '../../domain/quizScoring'
import type { StoredQuizResult } from '../../domain/quizStorage'

export const DEFAULT_CALENDAR_EMBED_URL =
  'https://cal.com/daniel-bueno-pacheco-zysyj2/30min?embed=true'

export const CALENDAR_PROMISE_COPY =
  'Gratuita · 30 min · Diagnóstico DLP (modo lectura, auditor CISSP)'

interface ResultadoQualifiedProps {
  result: StoredQuizResult
  calendarUrl: string
  vslUrl: string | null
}

function verdictHeading(result: StoredQuizResult): string {
  const name = result.contact?.nombre?.trim()
  const greeting = name ? `${name}, tu` : 'Tu'
  if (result.score >= 80) {
    return `${greeting} entorno presenta una exposición crítica que conviene acotar cuanto antes`
  }
  if (result.score >= 60) {
    return `${greeting} empresa tiene fugas evitables y margen claro de automatización segura`
  }
  return `${greeting} entorno encaja para un diagnóstico DLP preventivo en modo lectura`
}

function riskBadgeText(score: number): string {
  if (score >= 80) {
    return `Riesgo crítico · ${score}/100`
  }
  if (score >= 60) {
    return `Prioridad alta · ${score}/100`
  }
  return `Prioridad media · ${score}/100`
}

function ResultMetrics({ result }: { result: StoredQuizResult }) {
  const weeklyHours = Math.round((result.horasAnuales / 48) * 10) / 10
  const weeklyLabel = weeklyHours.toString().replace('.', ',')
  return (
    <div className="resultado-metrics">
      <div className="resultado-metric">
        <span className="resultado-metric__value">{result.horasAnuales}</span>
        <span className="resultado-metric__label">
          horas manuales perdidas al año (~{weeklyLabel} h/sem × 48 semanas)
        </span>
      </div>
      <div className="resultado-metric">
        <span className="resultado-metric__value">{result.diasLaborablesAnuales}</span>
        <span className="resultado-metric__label">días laborables equivalentes</span>
      </div>
      <div className="resultado-metric">
        <span className="resultado-metric__value">{result.score}/100</span>
        <span className="resultado-metric__label">índice de exposición</span>
      </div>
    </div>
  )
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

function ResultCategories({ categories }: { categories: readonly ExposureCategory[] }) {
  return (
    <section className="resultado-card" aria-labelledby="resultado-categories-title">
      <h2 id="resultado-categories-title" className="resultado-section-title">
        Las 4 áreas de exposición evaluadas
      </h2>
      <div className="resultado-categories">
        {categories.map((cat) => (
          <CategoryCard key={cat.name} category={cat} />
        ))}
      </div>
    </section>
  )
}

function ResultVslSection({ vslUrl }: { vslUrl: string }) {
  return (
    <section className="resultado-card" aria-labelledby="resultado-vsl-title">
      <h2 id="resultado-vsl-title" className="resultado-section-title">
        Cómo funciona el diagnóstico en modo lectura (3 min)
      </h2>
      <div className="resultado-embed resultado-embed--vsl">
        <iframe
          src={vslUrl}
          title="Vídeo explicativo del diagnóstico RexiAI"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </section>
  )
}

function ResultCalendarSection({ calendarUrl }: { calendarUrl: string }) {
  return (
    <section className="resultado-card" aria-labelledby="resultado-calendar-title">
      <h2 id="resultado-calendar-title" className="resultado-section-title">
        Reserva tu sesión de diagnóstico
      </h2>
      <p className="resultado-promise">{CALENDAR_PROMISE_COPY}</p>
      <div className="resultado-embed resultado-embed--calendar">
        <iframe src={calendarUrl} title="Reservar sesión de diagnóstico en Cal.com" />
      </div>
    </section>
  )
}

function ResultHero({ result }: { result: StoredQuizResult }) {
  return (
    <section className="resultado-hero" aria-labelledby="resultado-title">
      <span className="resultado-badge">{riskBadgeText(result.score)}</span>
      <h1 id="resultado-title" className="resultado-hero__title">
        {verdictHeading(result)}
      </h1>
      <p className="resultado-hero__subtitle">
        Resumen estimado a partir de tus respuestas sobre entorno, uso de IA, cumplimiento y carga
        manual.
      </p>
      <ResultMetrics result={result} />
    </section>
  )
}

export function ResultadoQualified({ result, calendarUrl, vslUrl }: ResultadoQualifiedProps) {
  return (
    <div className="resultado-stack">
      <ResultHero result={result} />
      <ResultCategories categories={result.categories} />
      {vslUrl && <ResultVslSection vslUrl={vslUrl} />}
      <ResultCalendarSection calendarUrl={calendarUrl} />
    </div>
  )
}
