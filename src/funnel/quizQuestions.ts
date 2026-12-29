export type QuestionFlag = 'green' | 'orange' | 'red'
export type QuestionId = 'sector' | 'volumen' | 'tiempo' | 'equipo' | 'urgencia'

export interface QuizOption {
  readonly value: string
  readonly label: string
  readonly score: number
  readonly flag: QuestionFlag
  readonly salida?: boolean
  readonly alto?: boolean
  readonly semana?: number
  readonly minutos?: number
  readonly conFecha?: boolean
}

export interface QuizQuestion {
  readonly id: QuestionId
  readonly title: string
  readonly options: readonly QuizOption[]
}

export type FunnelAnswers = Record<QuestionId, string>

export const PESOS: Readonly<Record<QuestionId, number>> = {
  sector: 10,
  volumen: 25,
  tiempo: 25,
  equipo: 30,
  urgencia: 10,
}

export const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'sector',
    title: '¿A qué se dedica tu empresa?',
    options: [
      { value: 'servicios', label: 'Servicios profesionales', score: 100, flag: 'green' },
      { value: 'industria', label: 'Industria o manufactura', score: 90, flag: 'green' },
      { value: 'comercio', label: 'Comercio o e-commerce', score: 100, flag: 'green' },
      { value: 'otra', label: 'Otra actividad', score: 60, flag: 'orange' },
      { value: 'sin-empresa', label: 'No tengo empresa', score: 0, flag: 'red', salida: true },
    ],
  },
  {
    id: 'volumen',
    title: '¿Cuántas veces a la semana repetís esa tarea manual?',
    options: [
      {
        value: 'mas-150',
        label: 'Más de 150 veces',
        score: 100,
        flag: 'green',
        semana: 180,
        alto: true,
      },
      {
        value: '75-150',
        label: 'Entre 75 y 150 veces',
        score: 90,
        flag: 'green',
        semana: 110,
        alto: true,
      },
      { value: '30-75', label: 'Entre 30 y 75 veces', score: 70, flag: 'green', semana: 50 },
      { value: 'menos-30', label: 'Menos de 30 veces', score: 30, flag: 'orange', semana: 20 },
    ],
  },
  {
    id: 'tiempo',
    title: '¿Cuánto tiempo se os va cada vez?',
    options: [
      { value: 'mas-15', label: 'Más de 15 minutos', score: 100, flag: 'green', minutos: 18 },
      { value: '10-15', label: 'Entre 10 y 15 minutos', score: 90, flag: 'green', minutos: 12 },
      { value: '5-10', label: 'Entre 5 y 10 minutos', score: 65, flag: 'green', minutos: 7 },
      { value: 'menos-5', label: 'Menos de 5 minutos', score: 25, flag: 'orange', minutos: 3 },
    ],
  },
  {
    id: 'equipo',
    title: '¿Cuántas personas trabajan actualmente en tu empresa?',
    options: [
      { value: 'mas_150', label: 'Más de 150 personas', score: 100, flag: 'green', alto: true },
      { value: '50_150', label: 'Entre 50 y 150 personas', score: 100, flag: 'green', alto: true },
      { value: '20_50', label: 'Entre 20 y 50 personas', score: 95, flag: 'green' },
      { value: 'menos_20', label: 'Menos de 20 personas', score: 25, flag: 'orange' },
    ],
  },
  {
    id: 'urgencia',
    title: '¿Cuándo os vendría bien empezar a recuperar ese tiempo?',
    options: [
      { value: 'cuanto-antes', label: 'Cuanto antes', score: 100, flag: 'green', conFecha: true },
      {
        value: '3-meses',
        label: 'En los próximos 3 meses',
        score: 90,
        flag: 'green',
        conFecha: true,
      },
      { value: 'este-ano', label: 'Este año', score: 60, flag: 'green', conFecha: true },
      {
        value: 'mirando',
        label: 'Solo estamos mirando',
        score: 30,
        flag: 'orange',
        conFecha: false,
      },
    ],
  },
]

export function findOption(id: QuestionId, value: string | undefined): QuizOption | undefined {
  const question = QUIZ_QUESTIONS.find((item) => item.id === id)
  return question?.options.find((option) => option.value === value)
}
