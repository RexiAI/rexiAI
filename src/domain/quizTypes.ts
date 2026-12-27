export type QuestionFlag = 'green' | 'orange' | 'red'
export type QuizLocale = 'es' | 'en'

export type QuestionId =
  'entorno' | 'ia_confidencial' | 'normativa_brechas' | 'horas_manuales' | 'empleados'

export type RolValue = 'yo' | 'compartido' | 'influyo' | 'solo_informo'

export interface QuizOption {
  readonly value: string
  readonly label: string
  readonly score: number
  readonly flag: QuestionFlag
  readonly diasSemana?: number
  readonly horasSemana?: number
  readonly disqualify?: boolean
  readonly requiresText?: boolean
}

export interface QuizQuestion {
  readonly id: QuestionId
  readonly title: string
  readonly subtitle: string
  readonly weight: number
  readonly options: readonly QuizOption[]
}

export interface RolOption {
  readonly value: RolValue
  readonly label: string
  readonly score: number
  readonly flag: QuestionFlag
}

export const ROL_WEIGHT = 0.1
