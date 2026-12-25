import { LegalPageNav } from '../components/LegalPageNav'
import { QuizContactForm } from '../components/quiz/QuizContactForm'
import { QuizFooter } from '../components/quiz/QuizFooter'
import { QuizQuestionStep } from '../components/quiz/QuizQuestionStep'
import { SkipLink } from '../components/SkipLink'
import { QUIZ_QUESTIONS } from '../domain/quizQuestions'

import { useQuizFlow, type QuizFlowOptions } from './useQuizFlow'
import './QuizForm.css'
import './Quiz.css'

export type QuizProps = QuizFlowOptions
type QuizFlowState = ReturnType<typeof useQuizFlow>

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
  const currentQuestion = QUIZ_QUESTIONS[flow.stepIndex]
  return (
    <QuizQuestionStep
      question={currentQuestion}
      stepIndex={flow.stepIndex}
      totalSteps={QUIZ_QUESTIONS.length}
      selectedValue={flow.answers[currentQuestion.id]}
      entornoOtro={flow.entornoOtro}
      onSelectOption={flow.handleSelectOption}
      onChangeEntornoOtro={flow.setEntornoOtro}
      onContinueCustomEnv={flow.handleContinueCustomEnv}
      onBack={flow.handleBack}
    />
  )
}

export function Quiz(props: QuizProps = {}) {
  const flow = useQuizFlow(props)
  return (
    <div className="quiz-page">
      <SkipLink />
      <LegalPageNav showLanguageSwitcher={false} />
      <main id="main" className="quiz-main">
        {flow.isContactStep ? <ContactStep flow={flow} /> : <QuestionStep flow={flow} />}
      </main>
      <QuizFooter />
    </div>
  )
}
