export const META_PIXEL_ID = '1896251891405618'

const CONTENT_NAME = 'Diagnostico RexiAI'

export interface MetaCookies {
  fbp: string
  fbc: string
}

export type FbqFn = (
  command: 'track' | 'trackCustom',
  eventName: string,
  params?: Record<string, unknown>,
) => void

interface PixelGlobal {
  fbq?: unknown
}

function parseCookieMap(cookieString: string): Map<string, string> {
  const map = new Map<string, string>()
  for (const part of cookieString.split(';')) {
    const idx = part.indexOf('=')
    if (idx <= 0) {
      continue
    }
    const key = part.slice(0, idx).trim()
    const val = part.slice(idx + 1).trim()
    if (key) {
      map.set(key, val)
    }
  }
  return map
}

function resolveFbcCookie(existingFbc: string, fbclid?: string): string {
  if (existingFbc) {
    return existingFbc
  }
  const clean = fbclid ? fbclid.trim() : ''
  return clean ? `fb.1.${Date.now()}.${clean}` : ''
}

export function readMetaCookies(cookieString: string, fbclid?: string): MetaCookies {
  const cookies = parseCookieMap(cookieString)
  const fbp = cookies.get('_fbp') ?? ''
  const fbc = resolveFbcCookie(cookies.get('_fbc') ?? '', fbclid)
  return { fbp, fbc }
}

export function getWindowFbq(): FbqFn | undefined {
  const candidate = (globalThis as unknown as PixelGlobal).fbq
  return typeof candidate === 'function' ? (candidate as FbqFn) : undefined
}

export function trackInitiateCheckout(fbq?: FbqFn): void {
  if (typeof fbq !== 'function') {
    return
  }
  fbq('track', 'InitiateCheckout', { content_name: CONTENT_NAME })
}

export function trackViewCalendar(fbq: FbqFn | undefined, value: number): void {
  if (typeof fbq !== 'function') {
    return
  }
  fbq('trackCustom', 'VeCalendario', {
    content_name: CONTENT_NAME,
    value,
    currency: 'EUR',
  })
}
