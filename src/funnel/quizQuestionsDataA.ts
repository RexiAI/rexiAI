import type { QuizQuestion } from './quizTypes.js'

export const QUIZ_QUESTIONS_PART_A: readonly QuizQuestion[] = [
  {
    id: 'entorno',
    title: '¿Qué entorno de trabajo usa principalmente tu empresa?',
    options: [
      {
        value: 'm365',
        label: 'Microsoft 365 (Teams, SharePoint, OneDrive, Outlook)',
        score: 100,
        flag: 'green',
      },
      {
        value: 'mixto',
        label: 'Mixto (Microsoft 365 + Google Workspace u otros)',
        score: 95,
        flag: 'green',
      },
      {
        value: 'google',
        label: 'Google Workspace (Drive, Gmail, Docs)',
        score: 60,
        flag: 'orange',
      },
      {
        value: 'otro',
        label: 'Otro entorno o servidores propios',
        score: 0,
        flag: 'red',
        salida: true,
      },
    ],
  },
  {
    id: 'ia_confidencial',
    title:
      '¿Cómo controláis hoy los datos confidenciales frente a IA pública, enlaces compartidos o WhatsApp?',
    options: [
      {
        value: 'sin_controles',
        label:
          'El equipo usa IA pública, WhatsApp o correo personal con archivos de trabajo, sin control técnico',
        score: 100,
        flag: 'green',
      },
      {
        value: 'uso_informal',
        label: 'Probablemente pasa cada semana, pero no tenemos visibilidad ni alertas',
        score: 90,
        flag: 'green',
      },
      {
        value: 'politica_papel',
        label: 'Tenemos una norma en papel, pero sin bloqueo técnico real',
        score: 75,
        flag: 'green',
      },
      {
        value: 'controlado',
        label: 'Todo está restringido técnicamente con políticas DLP activas y auditadas',
        score: 20,
        flag: 'orange',
      },
    ],
  },
  {
    id: 'normativa_brechas',
    title: '¿Qué os lleva a revisar ahora la seguridad de los datos y el uso de IA?',
    options: [
      {
        value: 'exigencia_normativa',
        label:
          'Presión normativa o de clientes (ISO 27001, NIS2, ENS, RGPD, auditorías o cuestionarios)',
        score: 100,
        flag: 'green',
      },
      {
        value: 'contratos_sensibles',
        label:
          'Desplegar Copilot o automatización con IA, o proteger contratos y salidas de empleados clave',
        score: 90,
        flag: 'green',
      },
      {
        value: 'preventivo',
        label: 'Prevención interna: ordenarlo antes de un incidente, sin fecha límite externa',
        score: 55,
        flag: 'orange',
      },
      {
        value: 'ninguna',
        label: 'No es una prioridad real ahora mismo',
        score: 15,
        flag: 'orange',
      },
    ],
  },
]
