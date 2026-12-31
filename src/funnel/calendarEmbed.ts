import { buildPrefilledCalendarUrl } from '../domain/quizCalendarUrl'
import type { StoredQuizResult } from '../domain/quizStorage'

import { ensureCal } from './calLoader'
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

export function buildCalendarConfig(
  result: FunnelStoredResult,
  calendarEmbedUrl = CALENDAR_EMBED_URL
): CalendarConfig {
  const prefill: CalendarPrefill = {
    name: cleanText(result.name),
    email: cleanText(result.email),
    attendeePhoneNumber: cleanText(result.phone).replace(/\s+/g, ''),
  }
  return {
    calLink: calendarLinkFromUrl(calendarEmbedUrl),
    link: buildPrefilledCalendarUrl(calendarEmbedUrl, calendarSource(result)),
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
