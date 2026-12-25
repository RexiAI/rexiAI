import {
  defaultStorage,
  persistAttribution,
  readAttribution,
  type AttributionData,
  type StorageLike,
} from './quizAttributionStore.js'

export {
  ATTRIB_STORAGE_KEY,
  readAttribution,
  type AttributionData,
  type StorageLike,
} from './quizAttributionStore.js'

export {
  getWindowFbq,
  META_PIXEL_ID,
  readMetaCookies,
  trackInitiateCheckout,
  trackViewCalendar,
  type FbqFn,
  type MetaCookies,
} from './quizMetaEvents.js'

export interface LocationLike {
  href: string
  search: string
}

const ATTRIB_PARAM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'fbclid',
] as const

interface LocationGlobal {
  location?: Partial<LocationLike>
}

function defaultLocation(): LocationLike | null {
  const loc = (globalThis as unknown as LocationGlobal).location
  if (!loc) {
    return null
  }
  return {
    href: typeof loc.href === 'string' ? loc.href : '',
    search: typeof loc.search === 'string' ? loc.search : '',
  }
}

function mergeParamFields(existing: AttributionData, params: URLSearchParams): AttributionData {
  const next: AttributionData = { ...existing }
  for (const key of ATTRIB_PARAM_KEYS) {
    const incoming = params.get(key)?.trim() ?? ''
    if (incoming) {
      next[key] = incoming
    }
  }
  return next
}

function hasIncomingAttribution(params: URLSearchParams): boolean {
  return ATTRIB_PARAM_KEYS.some((key) => Boolean(params.get(key)?.trim()))
}

function resolveLandingUrl(existing: string, href: string, incoming: boolean): string {
  return incoming || !existing ? href : existing
}

export function captureAttribution(
  location?: LocationLike | null,
  storage?: StorageLike | null,
): AttributionData {
  const loc = location === undefined ? defaultLocation() : location
  const store = storage === undefined ? defaultStorage() : storage
  const existing = readAttribution(store)
  if (!loc) {
    return existing
  }
  const params = new URLSearchParams(loc.search)
  const merged = mergeParamFields(existing, params)
  merged.landing_url = resolveLandingUrl(
    existing.landing_url,
    loc.href,
    hasIncomingAttribution(params),
  )
  merged.query_params = loc.search || existing.query_params
  persistAttribution(store, merged)
  return merged
}
