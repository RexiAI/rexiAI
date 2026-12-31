export interface FunnelSiteConfig {
  readonly country: string
  readonly calendarUrlDefault: string | null
  readonly calendarUrlsByCountry: Record<string, string>
}

const DEFAULT_COUNTRY = 'ES'
const ISO_ALPHA2_RE = /^[A-Z]{2}$/
const CONFIG_TIMEOUT_MS = 3000

const FALLBACK_CONFIG: FunnelSiteConfig = {
  country: DEFAULT_COUNTRY,
  calendarUrlDefault: null,
  calendarUrlsByCountry: {},
}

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

function parseFunnelConfig(raw: unknown): FunnelSiteConfig {
  if (!raw || typeof raw !== 'object') return FALLBACK_CONFIG
  const data = raw as Record<string, unknown>
  return {
    country: normalizeCountry(data.country),
    calendarUrlDefault:
      typeof data.calendarUrlDefault === 'string' ? data.calendarUrlDefault : null,
    calendarUrlsByCountry: normalizeUrlMap(data.calendarUrlsByCountry),
  }
}

export async function fetchFunnelSiteConfig(fetchImpl?: typeof fetch): Promise<FunnelSiteConfig> {
  const fn = fetchImpl ?? (typeof fetch === 'function' ? fetch : undefined)
  if (!fn) return FALLBACK_CONFIG
  try {
    const response = await fn('/api/config', { signal: AbortSignal.timeout(CONFIG_TIMEOUT_MS) })
    if (!response.ok) return FALLBACK_CONFIG
    const payload: unknown = await response.json()
    return parseFunnelConfig(payload)
  } catch {
    return FALLBACK_CONFIG
  }
}
