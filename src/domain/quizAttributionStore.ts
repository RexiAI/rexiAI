export const ATTRIB_STORAGE_KEY = 'diag_attrib'

export interface AttributionData {
  utm_source: string
  utm_medium: string
  utm_campaign: string
  utm_content: string
  utm_term: string
  fbclid: string
  landing_url: string
  query_params: string
}

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

const EMPTY_ATTRIBUTION: AttributionData = {
  utm_source: '',
  utm_medium: '',
  utm_campaign: '',
  utm_content: '',
  utm_term: '',
  fbclid: '',
  landing_url: '',
  query_params: '',
}

interface StorageGlobal {
  localStorage?: StorageLike
}

export function defaultStorage(): StorageLike | null {
  try {
    return (globalThis as unknown as StorageGlobal).localStorage ?? null
  } catch {
    return null
  }
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function parseStoredAttribution(raw: string | null): AttributionData {
  if (!raw) {
    return { ...EMPTY_ATTRIBUTION }
  }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') {
      return { ...EMPTY_ATTRIBUTION }
    }
    const r = parsed as Record<string, unknown>
    return {
      utm_source: asString(r.utm_source),
      utm_medium: asString(r.utm_medium),
      utm_campaign: asString(r.utm_campaign),
      utm_content: asString(r.utm_content),
      utm_term: asString(r.utm_term),
      fbclid: asString(r.fbclid),
      landing_url: asString(r.landing_url),
      query_params: asString(r.query_params),
    }
  } catch {
    return { ...EMPTY_ATTRIBUTION }
  }
}

export function readAttribution(storage?: StorageLike | null): AttributionData {
  const store = storage === undefined ? defaultStorage() : storage
  if (!store) {
    return { ...EMPTY_ATTRIBUTION }
  }
  try {
    return parseStoredAttribution(store.getItem(ATTRIB_STORAGE_KEY))
  } catch {
    return { ...EMPTY_ATTRIBUTION }
  }
}

export function persistAttribution(store: StorageLike | null, data: AttributionData): void {
  if (!store) {
    return
  }
  try {
    store.setItem(ATTRIB_STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Ignore storage errors in restricted browser contexts.
  }
}
