import type { QuizQuestion, RolOption } from './quizTypes.js'

export const QUIZ_QUESTIONS_PART_B: readonly QuizQuestion[] = [
  {
    id: 'normativa_brechas',
    title: '¿Qué presión normativa o de clientes tenéis en protección de datos y brechas?',
    subtitle: 'Evalúa el impacto regulatorio o contractual ante una auditoría o incidente.',
    weight: 0.15,
    options: [
      {
        value: 'exigencia_normativa',
        label: 'Exigencia normativa o de clientes (ISO 27001, NIS2, ENS, RGPD, auditorías)',
        score: 100,
        flag: 'green',
      },
      {
        value: 'contratos_sensibles',
        label: 'Nos preocupa una fuga o la salida de un empleado clave con datos sensibles',
        score: 90,
        flag: 'green',
      },
      {
        value: 'preventivo',
        label: 'Algo, pero aún no lo hemos priorizado',
        score: 65,
        flag: 'green',
      },
      {
        value: 'ninguna',
        label: 'No es una prioridad ahora mismo',
        score: 25,
        flag: 'orange',
      },
    ],
  },
  {
    id: 'horas_manuales',
    title:
      '¿Cuántas horas a la semana dedica el equipo a revisar permisos o tareas manuales de control?',
    subtitle:
      'Revisar permisos, incidencias de acceso o controlar manualmente dónde acaban los archivos.',
    weight: 0.1,
    options: [
      {
        value: 'mas_10h',
        label: 'Más de 10 horas a la semana',
        score: 100,
        flag: 'green',
        horasSemana: 12,
      },
      {
        value: 'entre_5_10h',
        label: 'Entre 5 y 10 horas a la semana',
        score: 90,
        flag: 'green',
        horasSemana: 7.5,
      },
      {
        value: 'entre_2_5h',
        label: 'Entre 2 y 5 horas a la semana',
        score: 75,
        flag: 'green',
        horasSemana: 3.5,
      },
      {
        value: 'menos_2h',
        label: 'Menos de 2 horas a la semana',
        score: 45,
        flag: 'orange',
        horasSemana: 1,
      },
    ],
  },
  {
    id: 'empleados',
    title: '¿Cuántas personas trabajan actualmente en tu empresa?',
    subtitle:
      'Nuestro programa DLP y automatización está diseñado para pymes B2B a partir de 20 personas.',
    weight: 0.1,
    options: [
      {
        value: 'mas_150',
        label: 'Más de 150 empleados',
        score: 100,
        flag: 'green',
      },
      {
        value: '50_150',
        label: 'Entre 50 y 150 empleados',
        score: 100,
        flag: 'green',
      },
      {
        value: '20_50',
        label: 'Entre 20 y 50 empleados',
        score: 95,
        flag: 'green',
      },
      {
        value: 'menos_20',
        label: 'Menos de 20 empleados',
        score: 0,
        flag: 'red',
        disqualify: true,
      },
    ],
  },
] as const

export const ROL_OPTIONS: readonly RolOption[] = [
  {
    value: 'yo',
    label: 'Yo (Dirección / CEO / CIO / CISO / Responsable IT)',
    score: 100,
    flag: 'green',
  },
  {
    value: 'compartido',
    label: 'Yo, con socios o dirección',
    score: 95,
    flag: 'green',
  },
  {
    value: 'influyo',
    label: 'Otra persona aprueba el presupuesto',
    score: 80,
    flag: 'green',
  },
  {
    value: 'solo_informo',
    label: 'Lo propongo a dirección',
    score: 65,
    flag: 'green',
  },
] as const
