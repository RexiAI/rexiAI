import type { QuizQuestion } from './quizTypes.js'

export const QUIZ_QUESTIONS_PART_A: readonly QuizQuestion[] = [
  {
    id: 'entorno',
    title: '¿Qué entorno de trabajo usa principalmente tu empresa?',
    subtitle:
      'Cada plataforma tiene puntos de fuga distintos (permisos, enlaces compartidos y correo).',
    weight: 0.15,
    options: [
      {
        value: 'm365',
        label: 'Microsoft 365 (Teams, SharePoint, OneDrive, Outlook)',
        score: 100,
        flag: 'green',
      },
      {
        value: 'google',
        label: 'Google Workspace (Drive, Gmail, Docs)',
        score: 95,
        flag: 'green',
      },
      {
        value: 'mixto',
        label: 'Mixto (Microsoft 365 + Google Workspace)',
        score: 100,
        flag: 'green',
      },
      {
        value: 'otro',
        label: 'Otro entorno / servidores propios',
        score: 65,
        flag: 'orange',
        requiresText: true,
      },
    ],
  },
  {
    id: 'ia_confidencial',
    title: '¿Cómo usa tu equipo ChatGPT, Claude o Gemini con datos internos?',
    subtitle:
      'Pegar contratos, nóminas o código en IA pública saca datos fuera de tu empresa (a diferencia de Copilot corporativo en tu propio entorno).',
    weight: 0.2,
    options: [
      {
        value: 'sin_controles',
        label: 'Pegan datos de clientes o internos en IA pública sin control',
        score: 100,
        flag: 'green',
      },
      {
        value: 'uso_informal',
        label: 'Probablemente lo usan, pero no tenemos visibilidad',
        score: 95,
        flag: 'green',
      },
      {
        value: 'politica_papel',
        label: 'Tenemos norma en papel, sin bloqueo técnico de IA pública',
        score: 80,
        flag: 'green',
      },
      {
        value: 'controlado',
        label:
          'Se aplican medidas técnicas que restringen el uso de IA pública (solo IA corporativa)',
        score: 30,
        flag: 'orange',
      },
    ],
  },
  {
    id: 'frecuencia_fuga',
    title:
      '¿Se utilizan con frecuencia medios no controlados para trabajar o transmitir información?',
    subtitle:
      'Enlaces abiertos de SharePoint/Drive, reenvíos externos, WhatsApp, WeTransfer o correos personales.',
    weight: 0.2,
    options: [
      {
        value: 'todos_los_dias',
        label: 'Sí, se utilizan medios no controlados de cualquier tipo',
        score: 100,
        flag: 'green',
        diasSemana: 5,
      },
      {
        value: 'varias_semana',
        label: 'Sí, cuando los impone un cliente o proveedor externo',
        score: 90,
        flag: 'green',
        diasSemana: 3.5,
      },
      {
        value: 'ocasional',
        label: 'Por política todo es corporativo, pero sin restricción técnica',
        score: 75,
        flag: 'green',
        diasSemana: 1.5,
      },
      {
        value: 'nunca',
        label: 'Todo está restringido a nivel técnico',
        score: 35,
        flag: 'orange',
        diasSemana: 0.5,
      },
    ],
  },
] as const
