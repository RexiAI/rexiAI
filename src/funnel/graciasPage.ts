import { captureAttribution } from '../domain/quizTracking'

import { mountConsentBanner } from './consentBanner'
import { byId, setHidden, setText } from './dom'
import { evento } from './events'
import { bootPixel } from './pixel'
import { firstName } from './resultadoContent'
import { readAppointment, readFunnelResult } from './storage'

import './funnel.css'
import './funnelForms.css'
import './graciasPage.css'

const DATE_FORMAT = new Intl.DateTimeFormat('es-ES', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
})

function applyGreeting(): void {
  const result = readFunnelResult()
  const name = result ? firstName(result.name ?? '') : ''
  const title = name ? `Gracias por agendar, ${name}` : 'Gracias por agendar'
  setText(byId('gracias-title'), title)
}

function showAppointment(): void {
  const appointment = readAppointment()
  if (!appointment) {
    setHidden(byId('gracias-cita'), true)
    return
  }
  const date = new Date(appointment.inicio)
  if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) {
    setHidden(byId('gracias-cita'), true)
    return
  }
  setText(byId('gracias-cita-texto'), DATE_FORMAT.format(date))
  setHidden(byId('gracias-cita'), false)
}

export function initGraciasPage(): void {
  if (!byId('gracias-app')) {
    return
  }
  captureAttribution()
  bootPixel()
  evento('VeGracias')
  mountConsentBanner()
  applyGreeting()
  showAppointment()
}

if (typeof document !== 'undefined' && byId('gracias-app')) {
  initGraciasPage()
}
