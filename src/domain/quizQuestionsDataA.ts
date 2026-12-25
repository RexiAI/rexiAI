import type { QuizQuestion } from './quizTypes.js'

export const QUIZ_QUESTIONS_PART_A: readonly QuizQuestion[] = [
  {
    id: 'entorno',
    title: '¿Qué entorno de trabajo usáis principalmente en la empresa?',
    subtitle: 'Esto nos indica qué controles técnicos DLP existen y dónde se concentra el riesgo.',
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
    title:
      '¿Cómo usa el equipo herramientas de IA pública (ChatGPT, Claude, Gemini en cuentas personales/gratuitas, etc.) con datos internos?',
    subtitle:
      'Pegar contratos, nóminas o código en IA pública saca datos fuera de tu entorno (a diferencia de Copilot corporativo, donde los datos permanecen en tu tenant y el riesgo principal son los permisos internos).',
    weight: 0.2,
    options: [
      {
        value: 'sin_controles',
        label: 'El equipo pega datos internos o de clientes en IA pública sin controles DLP',
        score: 100,
        flag: 'green',
      },
      {
        value: 'uso_informal',
        label: 'Probablemente usan IA pública por su cuenta, sin visibilidad ni bloqueo técnico',
        score: 95,
        flag: 'green',
      },
      {
        value: 'politica_papel',
        label:
          'Solo permitimos IA corporativa (p. ej. Copilot en el tenant) en papel, sin bloqueo técnico de IA pública',
        score: 80,
        flag: 'green',
      },
      {
        value: 'controlado',
        label:
          'La IA pública está bloqueada técnicamente con políticas DLP activas (solo entorno corporativo gobernado)',
        score: 30,
        flag: 'orange',
      },
    ],
  },
  {
    id: 'frecuencia_fuga',
    title:
      '¿Con qué frecuencia se comparten archivos sensibles fuera o por canales no controlados?',
    subtitle:
      'Enlaces abiertos de SharePoint/Drive, reenvíos externos, WhatsApp o correos personales.',
    weight: 0.2,
    options: [
      {
        value: 'todos_los_dias',
        label: 'Todos los días (5+ días/semana)',
        score: 100,
        flag: 'green',
        diasSemana: 5,
      },
      {
        value: 'varias_semana',
        label: '3 a 4 días a la semana',
        score: 90,
        flag: 'green',
        diasSemana: 3.5,
      },
      {
        value: 'ocasional',
        label: '1 a 2 días a la semana',
        score: 75,
        flag: 'green',
        diasSemana: 1.5,
      },
      {
        value: 'nunca',
        label: 'Casi nunca / está todo restringido',
        score: 35,
        flag: 'orange',
        diasSemana: 0.5,
      },
    ],
  },
] as const
