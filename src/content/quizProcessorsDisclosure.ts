// Extra processor rows for the diagnostic quiz funnel (Cal.com, n8n, Meta Pixel).
export const QUIZ_PROCESSORS = {
  es: [
    ['Cal.com, Inc. (EE. UU.)', 'Reserva de sesiones de diagnóstico desde la página de resultados'],
    [
      'n8n (flujos de automatización gestionados por RexiAI)',
      'Recepción y gestión de respuestas del cuestionario de diagnóstico',
    ],
    [
      'Meta Platforms Ireland Ltd. (Irlanda)',
      'Medición publicitaria y de conversiones mediante Meta Pixel, únicamente si prestas tu consentimiento expreso',
    ],
  ] as const,
  en: [
    ['Cal.com, Inc. (USA)', 'Booking diagnostic sessions from the result page'],
    [
      'n8n (automation workflows managed by RexiAI)',
      'Receiving and routing diagnostic quiz submissions',
    ],
    [
      'Meta Platforms Ireland Ltd. (Ireland)',
      'Campaign and conversion measurement via Meta Pixel, only when you explicitly consent',
    ],
  ] as const,
} as const
