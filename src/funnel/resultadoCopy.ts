export const PERSONA = {
  nombre: 'Daniel Bueno',
  rol: 'Fundador e Ingeniero de Software · RexiAI',
  duracion: '30 min',
  formato: 'Videollamada',
  iniciales: 'DB',
  foto: '',
} as const

export function firstName(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) {
    return ''
  }
  const [first] = trimmed.split(/\s+/)
  return first ?? ''
}

export const RESULTADO_COPY = {
  tituloDocumento: 'Resultado de tu diagnóstico · RexiAI',
  saludo: (nombre: string) => (nombre ? `Hola, ${nombre}` : 'Hola'),
  figuraHoras: (horas: number) => `${horas} horas al año`,
  figuraCoste: (coste: string) => `${coste} al año`,
  agendaTitulo: 'Elige un hueco para tu sesión de diagnóstico',
  agendaIframeTitle: 'Reserva tu sesión de diagnóstico en Cal.com',
  planBAviso: 'El calendario no ha cargado. Puedes reservar tu sesión directamente.',
  planBBtn: 'Abrir calendario',
  noCompensaTitulo: 'Tu caso no compensa una auditoría automática',
  noCompensaTexto:
    'Según tus respuestas, hoy no merece la pena una auditoría automática. Si quieres, cuéntanos tu caso y lo revisamos.',
  mensajeLabel: 'Cuéntanos tu caso',
  mensajePlaceholder: 'Contexto, plazos o dudas...',
  enviarBtn: 'Enviar consulta',
  enviandoBtn: 'Enviando...',
  confirmacion: 'Hemos recibido tu mensaje. Te responderemos por email.',
  errorEnvio: 'No hemos podido enviar tu mensaje. Inténtalo de nuevo.',
  eventoAgenda: { content_name: 'Diagnostico' },
  eventoCalendarioContent: 'Diagnostico',
} as const
