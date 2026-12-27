import type { QuizQuestion } from './quizTypes.js'

export const QUIZ_QUESTIONS_PART_A: readonly QuizQuestion[] = [
  {
    id: 'entorno',
    title: '¿Qué entorno de trabajo usa principalmente tu empresa?',
    subtitle:
      'Cada plataforma tiene puntos de fuga distintos (permisos, enlaces compartidos y correo).',
    weight: 0.2,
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
    title:
      '¿Cómo salen hoy datos internos fuera de vuestro control (IA pública, enlaces abiertos o WhatsApp)?',
    subtitle:
      'Pegar contratos, nóminas o código en IA pública o enviarlos por canales no corporativos saca datos fuera de tu empresa.',
    weight: 0.25,
    options: [
      {
        value: 'sin_controles',
        label: 'Pegan datos en IA pública o los envían por WhatsApp/correo personal sin control',
        score: 100,
        flag: 'green',
      },
      {
        value: 'uso_informal',
        label: 'Probablemente ocurre cada semana, pero no tenemos visibilidad ni alertas',
        score: 95,
        flag: 'green',
      },
      {
        value: 'politica_papel',
        label: 'Tenemos norma en papel, pero sin bloqueo técnico real',
        score: 80,
        flag: 'green',
      },
      {
        value: 'controlado',
        label: 'Todo está restringido a nivel técnico (solo IA corporativa y permisos controlados)',
        score: 30,
        flag: 'orange',
      },
    ],
  },
] as const
