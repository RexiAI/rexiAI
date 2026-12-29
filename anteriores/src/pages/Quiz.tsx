import { LegalPageNav } from '../components/LegalPageNav'
import { QuizContactForm } from '../components/quiz/QuizContactForm'
import { QuizFooter } from '../components/quiz/QuizFooter'
import { QuizQuestionStep } from '../components/quiz/QuizQuestionStep'
import { SkipLink } from '../components/SkipLink'
import { getQuizQuestions } from '../domain/quizQuestions'
import { QUIZ_COPY, type QuizCopy } from '../i18n/quizCopy'

import { useQuizFlow, type QuizFlowOptions } from './useQuizFlow'
import './QuizHeader.css'
import './QuizForm.css'
import './Quiz.css'

export type QuizProps = QuizFlowOptions
type QuizFlowState = ReturnType<typeof useQuizFlow>

function QuizHeader({ copy }: { copy: QuizCopy }) {
  return (
    <header className="quiz-header">
      <p className="quiz-eyebrow-pill">
        <span className="quiz-eyebrow-pill__dot" aria-hidden="true" />
        {copy.eyebrow}
      </p>
      <h1 className="quiz-header__title">
        <span className="quiz-header__title-lead">{copy.titleLead}</span>{' '}
        <span className="quiz-header__title-bold">{copy.titleBold}</span>
      </h1>
      <p className="quiz-header__subtitle">{copy.subtitle}</p>
    </header>
  )
}

function QuizProgress({
  copy,
  stepIndex,
  totalSteps,
}: {
  copy: QuizCopy
  stepIndex: number
  totalSteps: number
}) {
  const max = totalSteps + 1
  const value = Math.min(stepIndex + 1, max)
  const pct = Math.round((value / max) * 100)
  const onContact = stepIndex >= totalSteps
  const suffix = onContact ? copy.progressFinal : copy.progressQuestion(stepIndex + 1, totalSteps)
  const label = `${copy.progressPrefix} · ${suffix}`
  const aria = onContact ? copy.progressFinalAria : copy.progressAria(stepIndex + 1, totalSteps)

  return (
    <div className="quiz-progress">
      <div className="quiz-progress__top">
        <span className="quiz-progress__label">{label}</span>
        <span className="quiz-progress__pct">{pct}%</span>
      </div>
      <progress className="quiz-progress__bar" value={value} max={max} aria-label={aria} />
    </div>
  )
}

function ContactStep({ flow }: { flow: QuizFlowState }) {
  return (
    <QuizContactForm
      values={flow.contact}
      errors={flow.errors}
      requiresPhone={flow.requiresPhone}
      submitting={flow.submitting}
      onChange={flow.handleContactChange}
      onSubmit={flow.handleSubmit}
      onBack={flow.handleBack}
    />
  )
}

function QuestionStep({ flow }: { flow: QuizFlowState }) {
  const questions = getQuizQuestions(flow.locale)
  const currentQuestion = questions[flow.stepIndex]
  return (
    <QuizQuestionStep
      question={currentQuestion}
      stepIndex={flow.stepIndex}
      selectedValue={flow.answers[currentQuestion.id]}
      entornoOtro={flow.entornoOtro}
      onSelectOption={flow.handleSelectOption}
      onChangeEntornoOtro={flow.setEntornoOtro}
      onContinueCustomEnv={flow.handleContinueCustomEnv}
      onBack={flow.handleBack}
    />
  )
}

export function Quiz(props: QuizProps) {
  const flow = useQuizFlow(props)
  const copy = QUIZ_COPY[flow.locale]
  const totalSteps = getQuizQuestions(flow.locale).length
  const stepNode = flow.isContactStep ? <ContactStep flow={flow} /> : <QuestionStep flow={flow} />

  return (
    <div className="quiz-page">
      <SkipLink />
      <LegalPageNav showLanguageSwitcher={true} />
      <main id="main" className="quiz-main">
        {!flow.isContactStep && <QuizHeader copy={copy} />}
        <QuizProgress copy={copy} stepIndex={flow.stepIndex} totalSteps={totalSteps} />
        {stepNode}
      </main>
      <QuizFooter />
    </div>
  )
}
