import type { QuizOption, QuizQuestion } from '../../domain/quizQuestions'
import { useI18n } from '../../i18n/I18nContext'
import { QUIZ_COPY } from '../../i18n/quizCopy'

interface QuizQuestionStepProps {
  question: QuizQuestion
  stepIndex: number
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
  selectedValue,
  entornoOtro,
  onSelectOption,
  onChangeEntornoOtro,
  onContinueCustomEnv,
  onBack,
}: QuizQuestionStepProps) {
  const { locale } = useI18n()
  const copy = QUIZ_COPY[locale]
  const showCustomInput = question.id === 'entorno' && selectedValue === 'otro'

  return (
    <section className="quiz-card" aria-labelledby="quiz-question-title">
      <h2 id="quiz-question-title" className="quiz-card__title">
        {question.title}
      </h2>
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
              <span className="quiz-option__radio" aria-hidden="true" />
              <span className="quiz-option__text">{option.label}</span>
            </button>
          )
        })}
      </div>

      {showCustomInput && (
        <div className="quiz-custom-env">
          <label htmlFor="entorno-otro-input" className="quiz-field__label">
            {copy.customEnvLabel}
          </label>
          <input
            id="entorno-otro-input"
            type="text"
            className="quiz-input"
            value={entornoOtro}
            placeholder={copy.customEnvPlaceholder}
            onChange={(event) => onChangeEntornoOtro(event.target.value)}
          />
          <button
            type="button"
            className="quiz-btn quiz-btn--primary"
            onClick={onContinueCustomEnv}
          >
            {copy.continueBtn}
          </button>
        </div>
      )}

      {stepIndex > 0 && (
        <div className="quiz-nav-actions">
          <button type="button" className="quiz-btn quiz-btn--ghost" onClick={onBack}>
            {copy.prevQuestion}
          </button>
        </div>
      )}
    </section>
  )
}
