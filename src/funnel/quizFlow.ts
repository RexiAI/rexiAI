import { evento } from './events'
import type { NavigateFn } from './navigation'
import { renderQuestion, setOptionsLocked, showViews } from './quizPageView'
import {
  QUIZ_QUESTIONS,
  type FunnelAnswers,
  type QuizOption,
  type QuizQuestion,
} from './quizQuestions'

export const ADVANCE_LOCK_MS = 300
export const TOTAL_QUESTIONS = QUIZ_QUESTIONS.length

export interface QuizState {
  stepIndex: number
  answers: FunnelAnswers
  lockedUntil: number
  firstAnswered: boolean
  submitting: boolean
}

export interface QuizContext {
  readonly state: QuizState
  readonly navigate: NavigateFn
  readonly fetchImpl?: typeof fetch
}

export function initialAnswers(): FunnelAnswers {
  return {
    entorno: '',
    ia_confidencial: '',
    normativa_brechas: '',
    empleados: '',
    urgencia: '',
  }
}

export function createQuizState(): QuizState {
  return {
    stepIndex: 0,
    answers: initialAnswers(),
    lockedUntil: 0,
    firstAnswered: false,
    submitting: false,
  }
}

function recordAnswerEvents(state: QuizState, question: QuizQuestion): void {
  if (!state.firstAnswered) {
    state.firstAnswered = true
    evento('InitiateCheckout', { content_name: 'Diagnostico' }, true)
  }
  const numero = QUIZ_QUESTIONS.findIndex((item) => item.id === question.id) + 1
  evento(`QuizPregunta${numero}`, { pregunta: question.id, numero })
}

export function renderCurrent(ctx: QuizContext): void {
  const { state } = ctx
  const question = QUIZ_QUESTIONS[state.stepIndex]
  if (!question) {
    return
  }
  showViews('progress', 'question-card')
  renderQuestion({
    question,
    stepIndex: state.stepIndex,
    total: TOTAL_QUESTIONS,
    selected: state.answers[question.id],
    onSelect: (option) => handleAnswer(ctx, option),
  })
}

function showFormStep(ctx: QuizContext): void {
  ctx.state.stepIndex = TOTAL_QUESTIONS
  showViews('form-screen')
  evento('QuizFormularioVisto')
}

function showExitStep(ctx: QuizContext): void {
  ctx.state.answers = initialAnswers()
  ctx.state.stepIndex = 0
  showViews('exit-screen')
  evento('QuizDescartado')
}

export function handleAnswer(ctx: QuizContext, option: QuizOption): void {
  const { state } = ctx
  if (Date.now() < state.lockedUntil) {
    return
  }
  const question = QUIZ_QUESTIONS[state.stepIndex]
  if (!question) {
    return
  }
  state.lockedUntil = Date.now() + ADVANCE_LOCK_MS
  setOptionsLocked(true)
  setTimeout(() => setOptionsLocked(false), ADVANCE_LOCK_MS)
  recordAnswerEvents(state, question)
  if (question.id === 'entorno' && option.salida) {
    showExitStep(ctx)
    return
  }
  state.answers = { ...state.answers, [question.id]: option.value }
  state.stepIndex += 1
  if (state.stepIndex >= TOTAL_QUESTIONS) {
    showFormStep(ctx)
    return
  }
  renderCurrent(ctx)
}

export function handleBack(ctx: QuizContext): void {
  if (ctx.state.stepIndex <= 0) {
    return
  }
  ctx.state.stepIndex -= 1
  renderCurrent(ctx)
}

export function handleExitBack(ctx: QuizContext): void {
  ctx.state.answers = initialAnswers()
  ctx.state.stepIndex = 0
  renderCurrent(ctx)
}
