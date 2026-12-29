import { readFileSync } from 'node:fs'
import path from 'node:path'

import type { FunnelStoredResult } from '../funnel/storage'

interface FunnelTestWindow {
  fbq?: unknown
  __eventos?: unknown[]
  __payload?: unknown
  __rexiFiredEvents?: Set<string>
  __rexiMetaPixelLoaded?: boolean
  Cal?: unknown
}

export interface CalMock {
  readonly calls: unknown[][]
  readonly dispatch: (action: string, payload?: unknown) => void
}

export function loadHtmlBody(file: string): void {
  const html = readFileSync(path.resolve(process.cwd(), file), 'utf8')
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  parsed.querySelectorAll('script').forEach((script) => script.remove())
  document.body.innerHTML = parsed.body.innerHTML
}

export function setWindowLocation(url: string): void {
  Object.defineProperty(window, 'location', {
    value: new URL(url),
    writable: true,
    configurable: true,
  })
}

export function clearCookie(name: string): void {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
}

export function resetFunnelGlobals(): void {
  const host = window as unknown as FunnelTestWindow
  delete host.fbq
  delete host.__eventos
  delete host.__payload
  delete host.__rexiFiredEvents
  delete host.__rexiMetaPixelLoaded
  delete host.Cal
  document.querySelectorAll('script').forEach((script) => script.remove())
  document.body.innerHTML = ''
  document.body.className = ''
  document.head.innerHTML = ''
  localStorage.clear()
  for (const entry of document.cookie.split(';')) {
    const name = entry.split('=')[0].trim()
    if (name) {
      clearCookie(name)
    }
  }
}

export function defaultResult(overrides: Partial<FunnelStoredResult> = {}): FunnelStoredResult {
  return {
    name: 'Marta Ruiz',
    email: 'marta@norte.es',
    phone: '+34 611222333',
    company: 'Norte SA',
    score: 94,
    encaja: true,
    conFecha: true,
    costeTotal: 52800,
    horasAnio: 1056,
    hasDisqualifier: false,
    redFlags: 0,
    orangeFlags: 0,
    fbp: 'fb.1.999.123',
    fbc: 'fb.1.999.abc',
    fbclid: 'abc',
    answers: {
      sector: 'servicios',
      volumen: '75-150',
      tiempo: '10-15',
      equipo: '50_150',
      urgencia: '3-meses',
    },
    nivel: 'critico',
    prioridad: 'alta',
    diasLaborables: 132,
    ...overrides,
  }
}

export function seedFunnelResult(overrides: Partial<FunnelStoredResult> = {}): FunnelStoredResult {
  const result = defaultResult(overrides)
  localStorage.setItem('diag_result', JSON.stringify(result))
  return result
}

export function seedAppointment(inicio: string): void {
  localStorage.setItem('diag_cita', JSON.stringify({ inicio }))
}

export function mockCal(): CalMock {
  const calls: unknown[][] = []
  const handlers = new Map<string, (payload: unknown) => void>()
  const cal = (...args: unknown[]): void => {
    calls.push(args)
    const options = args[1] as
      { action?: string; callback?: (payload: unknown) => void } | undefined
    if (args[0] === 'on' && options?.action && typeof options.callback === 'function') {
      handlers.set(options.action, options.callback)
    }
  }
  ;(window as unknown as FunnelTestWindow).Cal = cal
  return {
    calls,
    dispatch: (action: string, payload?: unknown): void => {
      handlers.get(action)?.(payload)
    },
  }
}

export function calEvents(calls: unknown[][]): unknown[][] {
  return calls.filter((call) => call[0] === 'on' || call[0] === 'inline' || call[0] === 'prefill')
}

export function fbqEvents(spy: ReturnType<typeof import('vitest').vi.fn>): unknown[][] {
  return (spy.mock.calls as unknown[][]).filter((call) => call[0] !== 'init')
}

export async function flushPromises(): Promise<void> {
  for (let index = 0; index < 6; index += 1) {
    await Promise.resolve()
  }
}

export function textById(id: string): string {
  return document.getElementById(id)?.textContent ?? ''
}

export function hiddenById(id: string): boolean | 'until-found' | undefined {
  return document.getElementById(id)?.hidden
}

export function bodyText(): string {
  return (document.body.textContent ?? '').replace(/\s+/g, ' ').trim()
}

export function clickById(id: string): void {
  document.getElementById(id)?.click()
}

export function setFieldValue(id: string, value: string): void {
  const element = document.querySelector<HTMLInputElement | HTMLSelectElement>(`#${id}`)
  if (element) {
    element.value = value
  }
}
