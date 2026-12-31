// Public site config for the SPA. Exposes only non-secret flags the frontend
// needs to render: billing mode, visitor geo country, and configurable Cal.com
// routing URLs.
//
// The SPA can't read server env, so it fetches this on load. Keep this endpoint
// secret-free and non-cacheable per visitor country.
import { isBillingEnabled } from '../src/domain/billing.js'
import { toSafeHttpsUrl } from '../src/domain/quizValidation.js'

import type { ApiHeaders, ApiRequest, ApiResponse } from './_lib/httpTypes.js'
import { requireMethod } from './_lib/routeGuards.js'

const GET_ONLY = ['GET']
const ISO_ALPHA2_RE = /^[A-Z]{2}$/
const DEFAULT_COUNTRY = 'ES'

function findHeader(headers: ApiHeaders | undefined, target: string): string {
  if (!headers) return ''
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() !== target) continue
    const raw = Array.isArray(value) ? value[0] : value
    return typeof raw === 'string' ? raw : ''
  }
  return ''
}

export function readCountryHeader(headers?: ApiHeaders): string {
  const candidate = findHeader(headers, 'x-vercel-ip-country').trim().toUpperCase()
  return ISO_ALPHA2_RE.test(candidate) ? candidate : DEFAULT_COUNTRY
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

export function parseCalendarUrlsByCountry(raw?: string): Record<string, string> {
  const trimmed = raw?.trim()
  if (!trimmed) return {}
  try {
    const parsed: unknown = JSON.parse(trimmed)
    return isPlainObject(parsed) ? sanitizeCalendarUrlMap(parsed) : {}
  } catch {
    return {}
  }
}

function sanitizeCalendarUrlMap(entries: Record<string, unknown>): Record<string, string> {
  const clean: Record<string, string> = {}
  for (const [rawKey, rawValue] of Object.entries(entries)) {
    const key = rawKey.trim().toUpperCase()
    if (!ISO_ALPHA2_RE.test(key) || typeof rawValue !== 'string') continue
    const safeUrl = toSafeHttpsUrl(rawValue)
    if (safeUrl) clean[key] = safeUrl
  }
  return clean
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (!requireMethod(req, res, GET_ONLY)) return
  res.setHeader?.('Cache-Control', 'private, no-store')
  res.setHeader?.('Vary', 'x-vercel-ip-country')
  res.status(200).json({
    billingEnabled: isBillingEnabled(),
    country: readCountryHeader(req.headers),
    calendarUrlDefault: toSafeHttpsUrl(process.env['CALENDAR_URL_DEFAULT']),
    calendarUrlsByCountry: parseCalendarUrlsByCountry(process.env['CALENDAR_URLS_BY_COUNTRY']),
  })
}
