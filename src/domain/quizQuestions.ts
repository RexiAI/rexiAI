import { QUIZ_QUESTIONS_EN, ROL_OPTIONS_EN } from '../i18n/quizQuestionsEn.js'

import { QUIZ_QUESTIONS_PART_A } from './quizQuestionsDataA.js'
import { QUIZ_QUESTIONS_PART_B, ROL_OPTIONS } from './quizQuestionsDataB.js'
import type {
  QuestionId,
  QuizLocale,
  QuizOption,
  QuizQuestion,
  RolOption,
  RolValue,
} from './quizTypes.js'

export { ROL_OPTIONS } from './quizQuestionsDataB.js'
export {
  ROL_WEIGHT,
  type QuestionFlag,
  type QuestionId,
  type QuizLocale,
  type QuizOption,
  type QuizQuestion,
  type RolOption,
  type RolValue,
} from './quizTypes.js'

export const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  ...QUIZ_QUESTIONS_PART_A,
  ...QUIZ_QUESTIONS_PART_B,
] as const

const QUIZ_QUESTIONS_LOCALE_EN: readonly QuizQuestion[] = QUIZ_QUESTIONS.map((q) => {
  const enCopy = QUIZ_QUESTIONS_EN[q.id]
  return {
    ...q,
    title: enCopy.title,
    subtitle: enCopy.subtitle,
    options: q.options.map((opt) => ({
      ...opt,
      label: enCopy.options[opt.value] ?? opt.label,
    })),
  }
})

const ROL_OPTIONS_LOCALE_EN: readonly RolOption[] = ROL_OPTIONS.map((opt) => ({
  ...opt,
  label: ROL_OPTIONS_EN[opt.value] ?? opt.label,
}))

export function getQuizQuestions(locale: QuizLocale = 'es'): readonly QuizQuestion[] {
  return locale === 'en' ? QUIZ_QUESTIONS_LOCALE_EN : QUIZ_QUESTIONS
}

export function getRolOptions(locale: QuizLocale = 'es'): readonly RolOption[] {
  return locale === 'en' ? ROL_OPTIONS_LOCALE_EN : ROL_OPTIONS
}

export function findQuestionOption(questionId: QuestionId, value: string): QuizOption | undefined {
  const question = QUIZ_QUESTIONS.find((q) => q.id === questionId)
  return question?.options.find((opt) => opt.value === value)
}

export function findRolOption(rol: RolValue): RolOption | undefined {
  return ROL_OPTIONS.find((opt) => opt.value === rol)
}
