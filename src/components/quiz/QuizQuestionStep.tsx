import type { QuizOption, QuizQuestion } from '../../domain/quizQuestions'

interface QuizQuestionStepProps {
  question: QuizQuestion
  stepIndex: number
  totalSteps: number
  selectedValue: string
  entornoOtro: string
  onSelectOption: (option: QuizOption) => void
  onChangeEntornoOtro: (value: string) => void
  onContinueCustomEnv: () => void
  onBack: () => void
}

export function QuizQuestionStep({
  question,
  stepIndex,
  totalSteps,
  selectedValue,
  entornoOtro,
  onSelectOption,
  onChangeEntornoOtro,
  onContinueCustomEnv,
  onBack,
}: QuizQuestionStepProps) {
  const showCustomInput = question.id === 'entorno' && selectedValue === 'otro'

  return (
    <section className="quiz-card" aria-labelledby="quiz-question-title">
      {stepIndex === 0 && (
        <p className="quiz-intro-eyebrow">
          Diagnóstico gratuito de fuga de datos e IA · 6 preguntas · 2 min · Auditor CISSP
        </p>
      )}
      <div className="quiz-progress" aria-label={`Pregunta ${stepIndex + 1} de ${totalSteps}`}>
        <span className="quiz-progress__label">
          Pregunta {stepIndex + 1} de {totalSteps}
        </span>
        <progress
          className="quiz-progress__bar"
          value={stepIndex + 1}
          max={totalSteps + 1}
          aria-label={`Progreso: pregunta ${stepIndex + 1} de ${totalSteps}`}
        />
      </div>

      <h1 id="quiz-question-title" className="quiz-card__title">
        {question.title}
      </h1>
      <p className="quiz-card__subtitle">{question.subtitle}</p>

      <div className="quiz-options" role="group" aria-label={question.title}>
        {question.options.map((option) => {
          const active = selectedValue === option.value
          return (
            <button
              key={option.value}
              type="button"
              className={active ? 'quiz-option quiz-option--selected' : 'quiz-option'}
              aria-pressed={active}
              onClick={() => onSelectOption(option)}
            >
              <span className="quiz-option__text">{option.label}</span>
            </button>
          )
        })}
      </div>

      {showCustomInput && (
        <div className="quiz-custom-env">
          <label htmlFor="entorno-otro-input" className="quiz-field__label">
            Cuéntanos qué entorno usáis para evaluarlo
          </label>
          <input
            id="entorno-otro-input"
            type="text"
            className="quiz-input"
            value={entornoOtro}
            placeholder="Ej.: Servidores on-premise + Nextcloud, AWS WorkDocs..."
            onChange={(event) => onChangeEntornoOtro(event.target.value)}
          />
          <button
            type="button"
            className="quiz-btn quiz-btn--primary"
            onClick={onContinueCustomEnv}
          >
            Continuar
          </button>
        </div>
      )}

      {stepIndex > 0 && (
        <div className="quiz-nav-actions">
          <button type="button" className="quiz-btn quiz-btn--ghost" onClick={onBack}>
            ← Pregunta anterior
          </button>
        </div>
      )}
    </section>
  )
}
