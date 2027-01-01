import { captureAttribution } from '../domain/quizTracking'

import {
  buildCalendarConfig,
  mountCalendarEmbed,
  type CalendarConfig,
  type CalendarHandlers,
} from './calendarEmbed'
import { ESPERA_CALENDARIO_MS, resolveCalendarEmbedUrl } from './config'
import { mountConsentBanner } from './consentBanner'
import { byId } from './dom'
import { evento } from './events'
import { isLocalMode } from './local'
import { browserNavigate, type NavigateFn } from './navigation'
import { bootPixel } from './pixel'
import { RESULTADO_CONTENT } from './resultadoContent'
import { initNoEncajaForm, type NoEncajaOptions } from './resultadoNoEncaja'
import {
  hideResultPage,
  renderQualifiedContent,
  showPlanBNotice,
  showResultViews,
} from './resultadoPageView'
import { fetchFunnelSiteConfig } from './siteConfigClient'
import { readFunnelResult, saveAppointment, type FunnelStoredResult } from './storage'

import './funnel.css'
import './funnelForms.css'
import './resultadoPage.css'

export interface ResultadoPageOptions extends NoEncajaOptions {
  readonly navigate?: NavigateFn
  readonly configFetchImpl?: typeof fetch
}

const BOOKING_NAVIGATION_MS = 600

function redirectToQuiz(options: ResultadoPageOptions): void {
  hideResultPage()
  const navigate = options.navigate ?? browserNavigate
  navigate('/quiz')
}

function createHandlers(
  config: CalendarConfig,
  navigate: NavigateFn
): { handlers: CalendarHandlers; showPlanB: () => void } {
  let timer: ReturnType<typeof setTimeout> | null = null
  const clear = (): void => {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
  }
  const showPlanB = (): void => {
    clear()
    showPlanBNotice(config.link)
    evento('AgendaPlanB')
  }
  const handlers: CalendarHandlers = {
    onLinkReady: () => {
      clear()
    },
    onLinkFailed: showPlanB,
    onBooking: (startTime) => {
      saveAppointment({ inicio: startTime })
      evento('AgendaReservada')
      setTimeout(() => navigate('/gracias'), BOOKING_NAVIGATION_MS)
    },
  }
  timer = setTimeout(showPlanB, ESPERA_CALENDARIO_MS)
  return { handlers, showPlanB }
}

function setupQualifiedCalendar(config: CalendarConfig, options: ResultadoPageOptions): void {
  const navigate = options.navigate ?? browserNavigate
  const { handlers } = createHandlers(config, navigate)
  if (!isLocalMode()) {
    mountCalendarEmbed({ config, handlers })
  }
}

function showQualified(result: FunnelStoredResult, options: ResultadoPageOptions): void {
  showResultViews('qualified-screen')
  renderQualifiedContent(result)
  evento('VeAgenda', RESULTADO_CONTENT.eventoAgenda)
  if (result.conFecha) {
    evento('VeCalendario', {
      content_name: RESULTADO_CONTENT.eventoCalendarioContent,
    })
  } else {
    evento('ResultadoSinFecha')
  }
  void fetchFunnelSiteConfig(options.configFetchImpl).then((siteConfig) => {
    const effectiveCountry = result.country || siteConfig.country || 'ES'
    const calendarUrl = resolveCalendarEmbedUrl({
      country: effectiveCountry,
      calendarUrlsByCountry: siteConfig.calendarUrlsByCountry,
      defaultUrl: siteConfig.calendarUrlDefault,
    })
    setupQualifiedCalendar(buildCalendarConfig(result, calendarUrl), options)
  })
}

function showNoEncaja(result: FunnelStoredResult, options: ResultadoPageOptions): void {
  showResultViews('no-encaja-screen')
  evento('VeAgenda', RESULTADO_CONTENT.eventoAgenda)
  evento('ResultadoNoEncaja')
  initNoEncajaForm(result, options)
}

export function initResultadoPage(options: ResultadoPageOptions = {}): void {
  if (!byId('resultado-app')) {
    return
  }
  const result = readFunnelResult()
  if (!result) {
    redirectToQuiz(options)
    return
  }
  captureAttribution()
  bootPixel()
  mountConsentBanner()
  if (result.encaja) {
    showQualified(result, options)
    return
  }
  showNoEncaja(result, options)
}

if (typeof document !== 'undefined' && byId('resultado-app')) {
  initResultadoPage()
}
