import { isLocalHost } from './config'

interface FunnelWindow {
  __payload?: unknown
}

export function isLocalMode(): boolean {
  if (typeof window === 'undefined') {
    return false
  }
  return isLocalHost(window.location.hostname)
}

export function recordLocalPayload(payload: Record<string, unknown>): void {
  const host = globalThis as unknown as FunnelWindow
  host.__payload = payload
  console.log(JSON.stringify(payload))
}
