import type { QuizQuestion } from './quizTypes.js'

export const QUIZ_QUESTIONS_PART_B: readonly QuizQuestion[] = [
  {
    id: 'empleados',
    title: '¿Cuántas personas trabajan actualmente en tu empresa?',
    options: [
      { value: 'mas_150', label: 'Más de 150 personas', score: 95, flag: 'green' },
      { value: '50_150', label: 'Entre 50 y 150 personas', score: 100, flag: 'green' },
      { value: '20_50', label: 'Entre 20 y 50 personas', score: 85, flag: 'green' },
      { value: 'menos_20', label: 'Menos de 20 personas', score: 0, flag: 'red' },
    ],
  },
  {
    id: 'urgencia',
    title: '¿En qué horizonte queréis tener esto diagnosticado y bajo control?',
    options: [
      {
        value: 'cuanto-antes',
        label: 'Cuanto antes (próximos 30 días)',
        score: 100,
        flag: 'green',
        conFecha: true,
      },
      {
        value: '3-meses',
        label: 'En los próximos 2–3 meses',
        score: 80,
        flag: 'green',
        conFecha: true,
      },
      {
        value: 'este-ano',
        label: 'A lo largo de este año',
        score: 45,
        flag: 'orange',
        conFecha: true,
      },
      {
        value: 'mirando',
        label: 'Solo estamos explorando / sin fecha',
        score: 10,
        flag: 'orange',
        conFecha: false,
      },
    ],
  },
]
