import type { FunnelLevel } from './quizScoring'

export const PERSONA = {
  nombre: 'Daniel Bueno',
  rol: 'Fundador e Ingeniero de Software · RexiAI',
  duracion: '30 min',
  formato: 'Videollamada',
  iniciales: 'DB',
  foto: '/daniel-bueno.png',
} as const

const LEVEL_LABELS: Readonly<Record<FunnelLevel, string>> = {
  critico: 'Exposición crítica',
  alto: 'Exposición alta',
  medio: 'Exposición moderada',
  no_encaja: 'Fuera de alcance',
}

export function firstName(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) {
    return ''
  }
  const [first] = trimmed.split(/\s+/)
  return first ?? ''
}

export function levelLabel(nivel: FunnelLevel | undefined): string {
  return nivel ? LEVEL_LABELS[nivel] : LEVEL_LABELS.no_encaja
}

export const RESULTADO_CONTENT = {
  tituloDocumento: 'Resultado de tu diagnóstico · RexiAI',
  saludo: (nombre: string) => (nombre ? `Hola, ${nombre}` : 'Hola'),
  figuraExposicion: (score: number, nivel: FunnelLevel | undefined) =>
    `Índice de exposición: ${score}/100 · ${levelLabel(nivel)}`,
  agendaTitulo: 'Elige un hueco para tu sesión de diagnóstico',
  agendaIframeTitle: 'Reserva tu sesión de diagnóstico en Cal.com',
  planBAviso: 'El calendario no ha cargado. Puedes reservar tu sesión directamente.',
  planBBtn: 'Abrir calendario',
  noCompensaTitulo: 'Tu situación actual no encaja en este diagnóstico automático',
  noCompensaTexto:
    'Según tus respuestas, este diagnóstico no encaja con tu situación actual. Si quieres, cuéntanos tu caso y lo revisamos.',
  mensajeLabel: 'Cuéntanos tu caso',
  mensajePlaceholder: 'Contexto, plazos o dudas...',
  enviarBtn: 'Enviar consulta',
  enviandoBtn: 'Enviando...',
  confirmacion: 'Hemos recibido tu mensaje. Te responderemos por email.',
  errorEnvio: 'No hemos podido enviar tu mensaje. Inténtalo de nuevo.',
  eventoAgenda: { content_name: 'Diagnostico' },
  eventoCalendarioContent: 'Diagnostico',
} as const
