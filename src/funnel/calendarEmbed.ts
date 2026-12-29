import { buildPrefilledCalendarUrl } from '../domain/quizCalendarUrl'
import type { StoredQuizResult } from '../domain/quizStorage'

import { CALENDAR_EMBED_URL } from './config'
import type { FunnelStoredResult } from './storage'

export interface CalendarPrefill {
  readonly name: string
  readonly email: string
  readonly attendeePhoneNumber: string
}

export interface CalendarConfig {
  readonly calLink: string
  readonly link: string
  readonly prefill: CalendarPrefill
}

export interface CalendarHandlers {
  readonly onLinkReady: () => void
  readonly onLinkFailed: () => void
  readonly onBooking: (startTime: string) => void
}

interface CalCallable {
  (...args: unknown[]): void
  q?: unknown[][]
  ns?: Record<string, CalCallable>
  loaded?: boolean
}

interface CalWindow {
  Cal?: CalCallable
}

export function calendarLinkFromUrl(url: string): string {
  try {
    return new URL(url).pathname.replace(/^\/+/, '')
  } catch {
    return ''
  }
}

function calendarSource(result: FunnelStoredResult): StoredQuizResult {
  return {
    contact: { nombre: result.name, email: result.email, telefono: result.phone },
  } as unknown as StoredQuizResult
}

function cleanText(value: string | undefined): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function buildCalendarConfig(result: FunnelStoredResult): CalendarConfig {
  const prefill: CalendarPrefill = {
    name: cleanText(result.name),
    email: cleanText(result.email),
    attendeePhoneNumber: cleanText(result.phone).replace(/\s+/g, ''),
  }
  return {
    calLink: calendarLinkFromUrl(CALENDAR_EMBED_URL),
    link: buildPrefilledCalendarUrl(CALENDAR_EMBED_URL, calendarSource(result)),
    prefill,
  }
}

function recordOf(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object') {
    return {}
  }
  return value as Record<string, unknown>
}

function pickStartTime(records: Record<string, unknown>[]): string {
  for (const record of records) {
    if (typeof record.startTime === 'string') {
      return record.startTime
    }
  }
  return ''
}

export function extractStartTime(event: unknown): string {
  const rec = recordOf(event)
  return pickStartTime([rec, recordOf(rec.detail), recordOf(rec.data)])
}

function calWindow(): CalWindow {
  return globalThis as unknown as CalWindow
}

function ensureCal(): CalCallable {
  const host = calWindow()
  if (typeof host.Cal === 'function') {
    return host.Cal
  }
  const cal = ((...args: unknown[]) => {
    if (!cal.loaded) {
      cal.loaded = true
      cal.ns = cal.ns ?? {}
      ensureCalScript()
    }
    const [command, namespace] = args
    if (command === 'init' && typeof namespace === 'string') {
      const api = ((...apiArgs: unknown[]) => {
        api.q?.push(apiArgs)
      }) as CalCallable
      api.q = []
      cal.ns![namespace] = cal.ns![namespace] ?? api
      cal.ns![namespace].q!.push(args)
      cal.q!.push(['initNamespace', namespace])
      return
    }
    cal.q!.push(args)
  }) as CalCallable
  cal.q = []
  cal.ns = {}
  cal.loaded = false
  host.Cal = cal
  return cal
}

function ensureCalScript(): void {
  if (document.querySelector('script[src="https://app.cal.com/embed/embed.js"]')) {
    return
  }
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://app.cal.com/embed/embed.js'
  document.head.appendChild(script)
}

export function mountCalendarEmbed(input: {
  readonly config: CalendarConfig
  readonly handlers: CalendarHandlers
}): void {
  const cal = ensureCal()
  const { config, handlers } = input
  cal('init', { origin: 'https://cal.com' })
  cal('inline', {
    elementOrSelector: '#agenda',
    calLink: config.calLink,
    config: { layout: 'month_view', ...config.prefill },
  })
  cal('on', { action: 'linkReady', callback: handlers.onLinkReady })
  cal('on', { action: 'linkFailed', callback: handlers.onLinkFailed })
  cal('on', {
    action: 'bookingSuccessfulV2',
    callback: (event: unknown) => {
      const startTime = extractStartTime(event)
      if (startTime) {
        handlers.onBooking(startTime)
      }
    },
  })
}
