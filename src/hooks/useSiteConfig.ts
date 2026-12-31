import { useEffect, useState } from 'react'

export interface SiteConfig {
  billingEnabled: boolean
  country: string
  calendarUrlDefault: string | null
  calendarUrlsByCountry: Record<string, string>
  /** False until /api/config settles. Callers must not render a money story yet. */
  ready: boolean
}

const DEFAULT_COUNTRY = 'ES'
const ISO_ALPHA2_RE = /^[A-Z]{2}$/

// Fail-safe default: billing ENABLED, ES country, not ready. If /api/config is
// unreachable we assume charging is on and Spain default, so a backend hiccup
// never accidentally advertises "free" or leaves geo routing undefined.
const DEFAULT: SiteConfig = {
  billingEnabled: true,
  country: DEFAULT_COUNTRY,
  calendarUrlDefault: null,
  calendarUrlsByCountry: {},
  ready: false,
}

const FALLBACK_READY: SiteConfig = { ...DEFAULT, ready: true }

// Module-level cache + in-flight dedupe: Landing and the booking widget both
// read the flag, but it should only be fetched once per page load.
let cached: SiteConfig | null = null
let inflight: Promise<SiteConfig> | null = null

function normalizeCountry(raw: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_COUNTRY
  const clean = raw.trim().toUpperCase()
  return ISO_ALPHA2_RE.test(clean) ? clean : DEFAULT_COUNTRY
}

function normalizeUrlMap(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const map: Record<string, string> = {}
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value === 'string') map[key] = value
  }
  return map
}

function parseSiteConfig(raw: unknown): SiteConfig {
  if (!raw || typeof raw !== 'object') return FALLBACK_READY
  const data = raw as Record<string, unknown>
  return {
    billingEnabled: data.billingEnabled !== false,
    country: normalizeCountry(data.country),
    calendarUrlDefault:
      typeof data.calendarUrlDefault === 'string' ? data.calendarUrlDefault : null,
    calendarUrlsByCountry: normalizeUrlMap(data.calendarUrlsByCountry),
    ready: true,
  }
}

function load(): Promise<SiteConfig> {
  if (cached) return Promise.resolve(cached)
  if (!inflight) {
    // A hung /api/config must not leave the booking card pending forever. The
    // timeout falls through to the fail-safe paid mode with `ready: true`.
    inflight = fetch('/api/config', { signal: AbortSignal.timeout(3000) })
      .then((r) => (r.ok ? r.json() : FALLBACK_READY))
      .then((payload: unknown) => {
        cached = parseSiteConfig(payload)
        return cached
      })
      .catch(() => {
        cached = FALLBACK_READY
        return cached
      })
  }
  return inflight
}

export function useSiteConfig(): SiteConfig {
  const [cfg, setCfg] = useState<SiteConfig>(cached ?? DEFAULT)
  useEffect(() => {
    let alive = true
    void load().then((c) => {
      if (alive) setCfg(c)
    })
    return () => {
      alive = false
    }
  }, [])
  return cfg
}
