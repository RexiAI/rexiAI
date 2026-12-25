import {
  findQuestionOption,
  findRolOption,
  QUIZ_QUESTIONS,
  ROL_WEIGHT,
  type QuestionId,
  type QuizOption,
  type RolValue,
} from './quizQuestions.js'
import type { EvaluatedFactor, QuizAnswers } from './quizScoringReport.js'

function buildStandardFactor(
  id: QuestionId,
  option: QuizOption | undefined,
  weight: number,
): EvaluatedFactor {
  if (!option) {
    return { id, score: 0, flag: 'red', weight, disqualify: false, horasSemana: 0, diasSemana: 0 }
  }
  return {
    id,
    score: option.score,
    flag: option.flag,
    weight,
    disqualify: Boolean(option.disqualify),
    horasSemana: option.horasSemana ?? 0,
    diasSemana: option.diasSemana ?? 0,
  }
}

function evaluateEntornoFactor(
  option: QuizOption | undefined,
  weight: number,
  entornoOtro: string,
): EvaluatedFactor {
  if (option?.value !== 'otro') {
    return buildStandardFactor('entorno', option, weight)
  }
  const hasComment = entornoOtro.length > 0
  return {
    id: 'entorno',
    score: hasComment ? 65 : 0,
    flag: hasComment ? 'orange' : 'red',
    weight,
    disqualify: !hasComment,
    horasSemana: 0,
    diasSemana: 0,
  }
}

function evaluateRolFactor(rol: RolValue): EvaluatedFactor {
  const option = findRolOption(rol)
  return {
    id: 'rol',
    score: option?.score ?? 0,
    flag: option?.flag ?? 'red',
    weight: ROL_WEIGHT,
    disqualify: false,
    horasSemana: 0,
    diasSemana: 0,
  }
}

export function collectFactors(
  answers: QuizAnswers,
  rol: RolValue,
  trimmedEntornoOtro: string,
): Record<QuestionId | 'rol', EvaluatedFactor> {
  const result = {} as Record<QuestionId | 'rol', EvaluatedFactor>
  for (const question of QUIZ_QUESTIONS) {
    const option = findQuestionOption(question.id, answers[question.id])
    result[question.id] =
      question.id === 'entorno'
        ? evaluateEntornoFactor(option, question.weight, trimmedEntornoOtro)
        : buildStandardFactor(question.id, option, question.weight)
  }
  result.rol = evaluateRolFactor(rol)
  return result
}
