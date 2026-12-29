export type QuestionFlag = 'green' | 'orange' | 'red'
export type QuestionId =
  'entorno' | 'ia_confidencial' | 'normativa_brechas' | 'empleados' | 'urgencia'

export interface QuizOption {
  readonly value: string
  readonly label: string
  readonly score: number
  readonly flag: QuestionFlag
  readonly salida?: boolean
  readonly conFecha?: boolean
}

export interface QuizQuestion {
  readonly id: QuestionId
  readonly title: string
  readonly options: readonly QuizOption[]
}

export type FunnelAnswers = Record<QuestionId, string>
