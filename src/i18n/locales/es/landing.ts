export const esLanding = {
  head: {
    title: 'RexiAI | Ciberseguridad DLP (Microsoft 365) y Automatización Segura para Empresas',
    description:
      'Auditorías DLP en Microsoft 365 y automatización segura para que los datos no se escapen de tu empresa. Diagnóstico y controles reales para pymes B2B en España, por ingenieros de telecomunicaciones ex-Santander (ciberseguridad), BME y Verisure y especialista certificado CISSP.',
    locale: 'es_ES',
    alternate: 'en_GB',
  },
  a11y: {
    skipToContent: 'Saltar al contenido',
  },
  nav: {
    services: 'Servicios',
    booking: 'Hablemos',
    contact: 'Contacto',
    privacy: 'Privacidad',
  },
  switcher: {
    es: 'ES',
    en: 'EN',
  },
  hero: {
    eyebrow: 'Prevención de fuga de datos (DLP) y automatización segura · Pymes B2B en España',
    headline: 'Cierra las fugas de datos de tu empresa sin depender de informes que nadie ejecuta.',
    subtext:
      'Tú marcas dónde se escapan tus datos y qué procesos manuales te frenan; nosotros diagnosticamos las brechas DLP en Microsoft 365, Google Workspace o tu ERP e implantamos controles reales con alcance, precio y calendario cerrados antes de empezar.',
    proof:
      'Ingenieros de Telecomunicaciones (ex-Santander ciberseguridad, BME y Verisure) · Especialista certificado CISSP · NDA y RGPD art. 28 desde el día 1.',
    ctaBooking: 'Reservar llamada técnica (30 min, sin coste)',
    ctaServices: 'Ver servicios y formatos',
  },
  services: {
    title: 'Protege tus datos y automatiza tu operación con un mismo criterio de ingeniería',
    subtitle:
      'Primero cierras las fugas que ya tienes; después automatizas tus procesos críticos sin abrir nuevas vías de salida.',
    whatItSolvesLabel: 'Qué resuelve',
    deliverableLabel: 'Entregable concreto',
    backingLabel: 'Respaldo técnico',
    capabilities: [
      {
        id: 'dlp-m365',
        title: 'Ciberseguridad y Prevención de Fuga de Datos (DLP / Microsoft 365)',
        whatItSolves:
          'Tu empresa expone datos sin saberlo en SharePoint, OneDrive, Teams, Exchange y herramientas de IA: permisos heredados sin gobierno, enlaces públicos sin caducidad y archivos confidenciales sin etiquetar.',
        deliverable:
          'Diagnóstico priorizado en modo lectura y hoja de ruta ejecutable con calendario cerrado, con implantación opcional en Microsoft Purview y controles anti-exfiltración en producción.',
        backing:
          'Práctica respaldada por un especialista certificado CISSP con experiencia en auditorías de entornos Microsoft.',
      },
      {
        id: 'secure-automation',
        title: 'Automatización Segura de Procesos e Integración ERP',
        whatItSolves:
          'Tus procesos administrativos críticos dependen de hojas de cálculo frágiles, copias manuales entre ERP y correo, o scripts sin auditoría ni control de accesos.',
        deliverable:
          'Software y automatizaciones a medida desplegadas en tu propia infraestructura, con código limpio, trazabilidad completa y 100 % de propiedad para tu empresa.',
        backing:
          'Ingeniería de software con más de 10 años en sistemas críticos y regulados, sin dependencias ocultas ni cajas negras.',
      },
    ],
    beforeLabel: 'antes',
    afterLabel: 'después',
    examples: [
      {
        id: 'dlp-control',
        trade: 'Control de datos (M365 / DLP)',
        before:
          'Carpetas de SharePoint y enlaces de OneDrive compartidos sin caducidad ni visibilidad sobre qué sale fuera.',
        after:
          'Etiquetas de sensibilidad, políticas DLP activas en Microsoft Purview y alertas claras sobre intentos de exfiltración.',
      },
      {
        id: 'erp-operations',
        trade: 'Operación y ERP',
        before:
          'Facturas, pedidos y partes volcados a mano entre correo, Excel y el ERP con errores recurrentes.',
        after:
          'Integración automatizada sobre tu infraestructura, con validación de datos, registros de auditoría y control total.',
      },
    ],
  },
  pricing: {
    title: 'Dos formatos de intervención. Alcance cerrado, sin bolsas de horas.',
    intro:
      'Tu pyme (entre 20 y 250 empleados) marca el alcance: auditamos Microsoft 365 y Purview, y también Google Workspace, entornos híbridos y ERP. Tras la sesión técnica de 30 minutos recibes presupuesto y calendario cerrados en 48 h.',
    diagnostic: {
      recommended: 'Punto de partida recomendado',
      tag: 'Formato 01 · Diagnóstico',
      label: 'Diagnóstico de Fuga de Datos (DLP)',
      figure: 'Solo lectura · Alcance cerrado',
      scope: 'Para empresas que necesitan saber dónde se fuga su información antes de tocar nada.',
      note: 'Auditoría sin cambios en producción sobre correo, nube, permisos externos e IA generativa, con informe ejecutivo y hoja de ruta priorizada. Especialidad nativa en Microsoft 365 / Purview; alcance y calendario cerrados por escrito tras la llamada para Google Workspace y entornos híbridos.',
      cta: 'Solicitar sesión técnica',
    },
    implementation: {
      tag: 'Formato 02 · Ejecución',
      label: 'Implementación DLP + Automatización Segura',
      figure: 'En producción · Alcance cerrado',
      scope:
        'Para equipos que quieren cerrar brechas reales y automatizar procesos críticos sin abrir nuevos riesgos.',
      note: 'Despliegue nativo en Microsoft Purview / M365 o arquitectura adaptada a tu stack corporativo, automatización segura de flujos internos sin datos expuestos, documentación técnica y traspaso al equipo IT. Precio y calendario cerrados antes de iniciar.',
      cta: 'Solicitar sesión técnica',
    },
    callout: {
      title: '¿Para quién no es este servicio?',
      body: 'Si tu empresa tiene menos de 20 empleados, buscas soporte IT reactivo del día a día o solo necesitas un PDF para «cumplir el trámite» sin corregir brechas reales, no somos el proveedor adecuado.',
    },
  },
  proof: {
    title: 'Por qué confiar el acceso a tus sistemas',
    pillars: [
      {
        id: 'critical-systems',
        title: 'Ingeniería de sistemas críticos (+10 años)',
        body: 'Trayectoria en desarrollo e ingeniería de software en entornos regulados y de alta exigencia: Open Digital Services (Grupo Santander, equipo de ciberseguridad), Grupo BME (Bolsas y Mercados Españoles) y Verisure España.',
      },
      {
        id: 'cissp-leadership',
        title: 'Liderazgo técnico certificado CISSP',
        body: 'Práctica liderada junto a especialista certificado CISSP con experiencia en auditorías de entornos Microsoft. La identidad completa y las credenciales se comparten en privado bajo NDA en la llamada inicial.',
      },
      {
        id: 'legal-ownership',
        title: 'Transparencia legal y propiedad total',
        body: 'Firma de acuerdo de confidencialidad (NDA) y contrato de encargado de tratamiento (RGPD art. 28) desde el minuto uno. El código, las políticas y los datos permanecen siempre en las cuentas del cliente.',
      },
    ],
  },
  about: {
    title: 'Quién estará al frente de tu proyecto',
    name: 'Daniel Bueno',
    role: 'Fundador e Ingeniero de Software · RexiAI',
    location: 'España (trabajo en remoto y sesiones presenciales bajo proyecto)',
    email: 'info@rexi-ai.com',
    githubLabel: 'github.com/RexiAI',
    githubUrl: 'https://github.com/RexiAI',
    bio: 'Ingeniero de Telecomunicaciones por la Universidad de Valladolid, con más de 10 años construyendo software en entornos críticos y regulados: equipo de ciberseguridad de Open Digital Services (Banco Santander), Grupo BME y Verisure España. En RexiAI lidero la arquitectura de automatización segura y remediación técnica, colaborando en auditoría y DLP con liderazgo técnico certificado CISSP.',
  },
}
