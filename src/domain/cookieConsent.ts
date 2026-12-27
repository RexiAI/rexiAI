import type { StorageLike } from './quizTracking.js'

export const CONSENT_STORAGE_KEY = 'rexi_cookie_consent'
export const CONSENT_CHANGE_EVENT = 'rexi-consent-change'

export type ConsentDecision = 'accepted' | 'rejected'
export type ConsentStatus = ConsentDecision | null

interface ConsentBrowserGlobal {
  localStorage?: StorageLike & { removeItem?: (key: string) => void }
  dispatchEvent?: (event: Event) => boolean
  fbq?: (...args: unknown[]) => void
  __rexiMetaPixelLoaded?: boolean
}

function browserGlobal(): ConsentBrowserGlobal {
  return globalThis as unknown as ConsentBrowserGlobal
}

function defaultStorage(): (StorageLike & { removeItem?: (key: string) => void }) | null {
  try {
    return browserGlobal().localStorage ?? null
  } catch {
    return null
  }
}

export function readCookieConsent(storage?: StorageLike | null): ConsentStatus {
  const store = storage === undefined ? defaultStorage() : storage
  if (!store) {
    return null
  }
  try {
    const raw = store.getItem(CONSENT_STORAGE_KEY)
    if (raw === 'accepted' || raw === 'rejected') {
      return raw
    }
    return null
  } catch {
    return null
  }
}

export function hasMarketingConsent(storage?: StorageLike | null): boolean {
  return readCookieConsent(storage) === 'accepted'
}

function notifyConsentChange(): void {
  const dispatch = browserGlobal().dispatchEvent
  if (typeof dispatch === 'function' && typeof Event === 'function') {
    dispatch.call(globalThis, new Event(CONSENT_CHANGE_EVENT))
  }
}

function syncMetaPixelConsent(action: 'grant' | 'revoke'): void {
  const host = browserGlobal()
  if (host.__rexiMetaPixelLoaded && typeof host.fbq === 'function') {
    host.fbq('consent', action)
  }
}

export function saveCookieConsent(decision: ConsentDecision, storage?: StorageLike | null): void {
  const store = storage === undefined ? defaultStorage() : storage
  if (store) {
    try {
      store.setItem(CONSENT_STORAGE_KEY, decision)
    } catch {
      // Ignore storage failures in restricted browser contexts.
    }
  }
  if (storage === undefined) {
    syncMetaPixelConsent(decision === 'accepted' ? 'grant' : 'revoke')
  }
  notifyConsentChange()
}

export function clearCookieConsent(): void {
  const store = defaultStorage()
  if (store && typeof store.removeItem === 'function') {
    try {
      store.removeItem(CONSENT_STORAGE_KEY)
    } catch {
      // Ignore storage failures in restricted browser contexts.
    }
  }
  syncMetaPixelConsent('revoke')
  notifyConsentChange()
}
