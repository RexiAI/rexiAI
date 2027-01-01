import type { QuizMessages } from './quizMessages'

export const QUIZ_ES: QuizMessages = {
  documentTitle: 'Diagnóstico DLP y seguridad en la nube · RexiAI',
  skipToContent: 'Saltar al contenido',
  header: {
    brandLabel: 'RexiAI',
    homeAriaLabel: 'RexiAI — inicio',
    langGroupAriaLabel: 'Seleccionar idioma',
    esLabel: 'ES',
    enLabel: 'EN',
  },
  hero: {
    titleLead: 'Descubre qué exposición tienen tus datos',
    titleAccent: 'en Microsoft 365 o Google Workspace',
    subtitle:
      '5 preguntas · 1 minuto · te mostramos tu índice de exposición y los siguientes pasos',
  },
  progress: {
    eyebrow: 'TU DIAGNÓSTICO',
    stepLabel: (step, total, pct) => `Pregunta ${step} de ${total} · ${pct}%`,
    finalStepLabel: 'Último paso · 100%',
    ariaLabel: 'Progreso del diagnóstico',
  },
  optionsAriaLabel: 'Opciones de la pregunta',
  backLabel: 'Pregunta anterior',
  questions: {
    entorno: {
      title: '¿Qué entorno de trabajo usa principalmente tu empresa?',
      subtitle: 'Selecciona la plataforma principal donde vive tu documentación corporativa.',
      options: {
        m365: 'Microsoft 365 (Teams, SharePoint, OneDrive, Outlook)',
        mixto: 'Mixto (Microsoft 365 + Google Workspace u otros)',
        google: 'Google Workspace (Drive, Gmail, Docs)',
        otro: 'Otro entorno o servidores propios',
      },
    },
    ia_confidencial: {
      title:
        '¿Cómo controláis hoy los datos confidenciales frente a IA pública, enlaces compartidos o WhatsApp?',
      subtitle: 'Indica el nivel de control técnico real que tenéis hoy sobre la salida de datos.',
      options: {
        sin_controles:
          'El equipo usa IA pública, WhatsApp o correo personal con archivos de trabajo, sin control técnico',
        uso_informal: 'Probablemente pasa cada semana, pero no tenemos visibilidad ni alertas',
        politica_papel: 'Tenemos una norma en papel, pero sin bloqueo técnico real',
        controlado: 'Todo está restringido técnicamente con políticas DLP activas y auditadas',
      },
    },
    normativa_brechas: {
      title: '¿Qué os lleva a revisar ahora la seguridad de los datos y el uso de IA?',
      subtitle: 'Elige el principal motivo que impulsa esta revisión en tu organización.',
      options: {
        exigencia_normativa:
          'Presión normativa o de clientes (ISO 27001, NIS2, ENS, RGPD, auditorías o cuestionarios)',
        contratos_sensibles:
          'Desplegar Copilot o automatización con IA, o proteger contratos y salidas de empleados clave',
        preventivo: 'Prevención interna: ordenarlo antes de un incidente, sin fecha límite externa',
        ninguna: 'No es una prioridad real ahora mismo',
      },
    },
    empleados: {
      title: '¿Cuántas personas trabajan actualmente en tu empresa?',
      subtitle: 'Nos ayuda a dimensionar el alcance del entorno y las políticas DLP.',
      options: {
        mas_150: 'Más de 150 personas',
        '50_150': 'Entre 50 y 150 personas',
        '20_50': 'Entre 20 y 50 personas',
        menos_20: 'Menos de 20 personas',
      },
    },
    urgencia: {
      title: '¿En qué horizonte queréis tener esto diagnosticado y bajo control?',
      subtitle: 'Indica el plazo objetivo para cerrar el diagnóstico y el plan de acción.',
      options: {
        'cuanto-antes': 'Cuanto antes (próximos 30 días)',
        '3-meses': 'En los próximos 2–3 meses',
        'este-ano': 'A lo largo de este año',
        mirando: 'Solo estamos explorando / sin fecha',
      },
    },
  },
  exit: {
    title: 'Todavía no podemos ayudarte con este diagnóstico',
    body: 'Este diagnóstico está especializado en Microsoft 365 y Google Workspace. Si usas otro entorno, no podemos evaluar tu caso con estas preguntas.',
    backLabel: 'Volver',
  },
  leadForm: {
    title: '¿A dónde te mandamos el informe?',
    subtitle: 'Te mostramos al instante tu índice de exposición y reservamos tu diagnóstico.',
    nameLabel: 'Nombre *',
    emailLabel: 'Email corporativo *',
    phoneLabel: 'WhatsApp *',
    phonePrefixAria: 'Prefijo internacional',
    phonePlaceholder: '600 123 456',
    countryLabel: 'País *',
    countries: {
      ES: 'España',
      MX: 'México',
      US: 'Estados Unidos',
      CO: 'Colombia',
      AR: 'Argentina',
      PT: 'Portugal',
      FR: 'Francia',
      GB: 'Reino Unido',
      OTHER: 'Otro país',
    },
    companyLabel: 'Empresa (opcional)',
    backLabel: 'Volver',
    submitLabel: 'Ver mi informe →',
    legalLead:
      'Responsable: RexiAI · Finalidad: preparar y enviarte tu diagnóstico · Consulta nuestra ',
    legalLink: 'Política de privacidad',
  },
  loading: {
    title: 'Preparando tu informe',
    steps: [
      'Analizamos tus respuestas',
      'Calculamos tu nivel de exposición',
      'Preparamos tu agenda',
    ],
  },
  consent: {
    ariaLabel: 'Preferencias de cookies',
    text: 'Usamos cookies analíticas y de medición publicitaria. Puedes aceptarlas o rechazarlas.',
    rejectLabel: 'Rechazar',
    acceptLabel: 'Aceptar',
  },
  pixel: {
    contentName: 'Diagnostico',
  },
}
