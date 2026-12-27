export const esSupport = {
  faq: {
    cta: '¿Sigues con dudas? Reserva la llamada técnica de 30 minutos',
    title: 'Preguntas frecuentes',
    items: [
      {
        id: 'credentials-nda',
        question: '¿Quién accede a nuestros sistemas y qué garantías legales y técnicas ofrecéis?',
        answer:
          'Firmamos acuerdo de confidencialidad (NDA) y contrato de encargado de tratamiento conforme al RGPD art. 28 antes de tocar ningún entorno. La ejecución técnica combina ingeniería con experiencia en banca y ciberseguridad junto a un especialista certificado CISSP que respalda el entregable de auditoría, con credenciales completas compartidas bajo NDA en la llamada inicial.',
      },
      {
        id: 'existing-it-provider',
        question: 'Ya tenemos proveedor IT para Microsoft 365. ¿Qué aportáis de distinto?',
        answer:
          'Un proveedor IT gestionado cubre soporte diario, licencias e incidencias operativas. Nosotros aportamos una revisión independiente especializada en prevención de fuga de datos (DLP), gobierno de permisos críticos y automatización avanzada, colaborando con tu proveedor actual sin sustituirlo.',
      },
      {
        id: 'tenant-data-ownership',
        question: '¿Dónde viven los datos, las políticas y el código que entregáis?',
        answer:
          'Todo permanece en tu propio tenant de Microsoft 365 y en tu infraestructura corporativa. No retenemos copias de tus documentos ni de tus bases de datos, y cualquier acceso temporal se concede con privilegio mínimo y es revocable al instante por tu equipo.',
      },
      {
        id: 'why-combine-dlp-automation',
        question: '¿Por qué combinar ciberseguridad DLP con automatización de procesos?',
        answer:
          'Porque las automatizaciones y herramientas de IA sin gobierno abren nuevas vías de exfiltración, mientras que las auditorías que no se traducen en código ni configuración dejan las brechas abiertas. Abordar ambos frentes con un mismo equipo garantiza automatizaciones seguras desde el diseño.',
      },
      {
        id: 'no-soc-no-erp-replacement',
        question: '¿Necesitamos contratar un SOC 24/7 o cambiar nuestro ERP actual?',
        answer:
          'No. Trabajamos sobre el Microsoft 365 y el ERP que ya utilizas hoy, sin migraciones traumáticas ni licencias sobredimensionadas. Si deseas seguimiento posterior, ofrecemos revisiones periódicas acotadas sin imponer un SOC 24/7 ni cuotas mensuales pesadas.',
      },
    ],
  },
  booking: {
    title: 'Reserva una llamada técnica inicial (30 min, sin coste)',
    narrativeFree:
      'Tu sesión técnica de 30 minutos, sin presentación comercial genérica: revisamos tu entorno Microsoft 365, tus riesgos de fuga de datos (DLP) o el proceso interno a automatizar, y validamos si encaja en un proyecto de alcance cerrado.',
    narrativePaid:
      'Tu sesión técnica de 30 minutos, sin presentación comercial genérica: revisamos tu entorno Microsoft 365, tus riesgos DLP o el proceso interno a automatizar y definimos una propuesta cerrada en 48 horas.',
    stepsFree: [
      'Elige hueco',
      'Revisamos tu entorno y prioridad',
      'Recibes propuesta cerrada en 48 h',
    ],
    stepsPaid: [
      'Elige hueco',
      'Revisamos tu entorno y prioridad',
      'Recibes propuesta cerrada en 48 h',
    ],
    qualificationTitle: 'Para aprovechar al máximo los 30 minutos, ten a mano:',
    qualificationItems: [
      'Nombre de tu empresa y sector',
      'Número aproximado de empleados',
      'Si operáis actualmente sobre Microsoft 365',
    ],
    priceLine: 'Sesión técnica de diagnóstico (30 min).',
    freeNote: 'Sesión inicial sin coste ni compromiso.',
    pending: 'Cargando la reserva…',
    form: {
      dateLabel: 'Fecha',
      dateHelper: 'Elige un día para ver los huecos disponibles (hora de Madrid)',
      dateSelected: 'Fecha elegida',
      slotLabel: 'Huecos disponibles',
      slotEmpty: 'Sin huecos ese día. Prueba otra fecha.',
      slotLoading: 'Cargando huecos...',
      durationLabel: 'Duración',
      emailLabel: 'Tu email corporativo',
      emailHelper: 'Usaremos este email para la confirmación',
      emailInvalid: 'Introduce un email válido',
      nameLabel: 'Tu nombre',
      nameHelper: 'Así sabremos con quién es la sesión',
      nameTooLong: 'El nombre es demasiado largo',
      companyLabel: 'Empresa',
      companyPlaceholder: 'Ej. Industrias Norte S.L.',
      companyHelper: 'Para preparar la sesión según vuestro entorno',
      companyInvalid: 'Introduce el nombre de tu empresa (mínimo 2 caracteres)',
      companySizeLabel: 'Tamaño de la empresa',
      companySizePlaceholder: 'Selecciona un rango',
      companySizeOptions: {
        under_25: '< 25 empleados',
        '25_50': '25-50 empleados',
        '51_150': '51-150 empleados',
        '151_250': '151-250 empleados',
        over_250: '> 250 empleados',
      },
      environmentLabel: '¿Cuál es vuestro entorno principal de trabajo y datos?',
      environmentPlaceholder: 'Selecciona vuestro entorno',
      environmentOptions: {
        m365: 'Microsoft 365 (SharePoint, Teams, correo)',
        google_workspace: 'Google Workspace (Drive, correo)',
        hybrid_erp: 'Entorno híbrido (nube + servidores propios / ERP)',
        other: 'Otro entorno',
      },
      primaryNeedLabel: 'Motivo principal',
      primaryNeedPlaceholder: 'Selecciona una prioridad',
      primaryNeedOptions: {
        dlp_audit: 'Auditoría DLP / fuga de datos',
        compliance: 'Requisito de cliente, seguro ciber o NIS2',
        automation: 'Automatización segura de procesos',
        both: 'Ambos / evaluar prioridades',
      },
      notesLabel: 'Contexto adicional (opcional)',
      notesPlaceholder:
        'Ej. N.º de usuarios, licencia M365 (Business Premium / E3 / E5) o urgencia...',
      notesTooLong: 'El contexto adicional supera los 400 caracteres',
      submit: 'Reservar y pagar',
      submitFree: 'Reservar llamada técnica (30 min, sin coste)',
      pending: 'Cargando…',
      submitting: 'Redirigiendo a Stripe...',
      submittingDirect: 'Enviando tu reserva...',
      required: 'Este campo es obligatorio',
      conflict: 'Ese hueco ya no está disponible. Elige otro.',
    },
    confirmation: {
      title: 'Reserva confirmada',
      dateLabel: 'Fecha',
      timeLabel: 'Hora',
      note: 'Te hemos enviado la confirmación por email, con el enlace para unirte a la sesión.',
    },
  },
  contact: {
    title: '¿Prefieres escribirnos por correo corporativo?',
    body: 'Cuéntanos brevemente tu empresa, tamaño aproximado del equipo y si el foco es diagnóstico DLP en Microsoft 365 o automatización interna. Respondemos en menos de 24 horas laborables.',
    cta: 'Enviar consulta por correo',
    email: 'info@rexi-ai.com',
  },
  result: {
    successTitle: 'Reserva recibida',
    successBody:
      'Tu reserva ha sido confirmada. Recibirás la confirmación por email y en tu calendario.',
    successAction: 'Volver al inicio',
    cancelTitle: 'Reserva cancelada',
    cancelBody: 'Has cancelado el proceso de pago. Puedes volver a intentarlo cuando quieras.',
    cancelAction: 'Volver a reservas',
  },
  footer: {
    rights: 'Todos los derechos reservados',
    privacy: 'Política de privacidad',
    legalNotice: 'Aviso legal',
    cookiePreferences: 'Preferencias de cookies',
  },
}
