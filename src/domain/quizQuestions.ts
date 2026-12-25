import { QUIZ_QUESTIONS_PART_A } from './quizQuestionsDataA.js'
import { QUIZ_QUESTIONS_PART_B, ROL_OPTIONS } from './quizQuestionsDataB.js'
import type { QuestionId, QuizOption, QuizQuestion, RolOption, RolValue } from './quizTypes.js'

export { ROL_OPTIONS } from './quizQuestionsDataB.js'
export {
  ROL_WEIGHT,
  type QuestionFlag,
  type QuestionId,
  type QuizOption,
  type QuizQuestion,
  type RolOption,
  type RolValue,
} from './quizTypes.js'

export const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  ...QUIZ_QUESTIONS_PART_A,
  ...QUIZ_QUESTIONS_PART_B,
] as const

export function findQuestionOption(questionId: QuestionId, value: string): QuizOption | undefined {
  const question = QUIZ_QUESTIONS.find((q) => q.id === questionId)
  return question?.options.find((opt) => opt.value === value)
}

export function findRolOption(rol: RolValue): RolOption | undefined {
  return ROL_OPTIONS.find((opt) => opt.value === rol)
}
