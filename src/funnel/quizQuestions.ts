import { QUIZ_QUESTIONS_PART_A } from './quizQuestionsDataA.js'
import { QUIZ_QUESTIONS_PART_B } from './quizQuestionsDataB.js'
import type { QuestionId, QuizQuestion } from './quizTypes.js'

export {
  type FunnelAnswers,
  type QuestionFlag,
  type QuestionId,
  type QuizOption,
  type QuizQuestion,
} from './quizTypes.js'

export const PESOS: Readonly<Record<QuestionId, number>> = {
  entorno: 20,
  ia_confidencial: 30,
  normativa_brechas: 20,
  empleados: 20,
  urgencia: 10,
}

export const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  ...QUIZ_QUESTIONS_PART_A,
  ...QUIZ_QUESTIONS_PART_B,
] as const

export function findOption(id: QuestionId, value: string | undefined) {
  const question = QUIZ_QUESTIONS.find((item) => item.id === id)
  return question?.options.find((option) => option.value === value)
}
