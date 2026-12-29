import { hasMarketingConsent } from '../domain/cookieConsent'
import { loadMetaPixel } from '../domain/metaPixelLoader'
import { readAttribution } from '../domain/quizAttributionStore'
import { META_PIXEL_ID, readMetaCookies } from '../domain/quizMetaEvents'

import { isLocalHost } from './config'

export interface MetaIds {
  fbp: string
  fbc: string
  fbclid: string
}

interface PixelGlobal {
  fbq?: (...args: unknown[]) => void
  __eventos?: unknown[]
  __rexiMetaPixelLoaded?: boolean
}

function pixelGlobal(): PixelGlobal {
  return globalThis as unknown as PixelGlobal
}

function currentCookie(): string {
  return typeof document === 'undefined' ? '' : document.cookie
}

function currentSearch(): string {
  return typeof window === 'undefined' ? '' : window.location.search
}

function deriveFbclidFromFbc(cookie: string): string {
  const { fbc } = readMetaCookies(cookie, '')
  if (!fbc) {
    return ''
  }
  const parts = fbc.split('.')
  return parts.length >= 4 ? parts.slice(3).join('.') : ''
}

export function getMetaIds(): MetaIds {
  const cookie = currentCookie()
  const fromUrl = new URLSearchParams(currentSearch()).get('fbclid')?.trim() ?? ''
  const stored = readAttribution().fbclid
  const fbclid = fromUrl || stored || deriveFbclidFromFbc(cookie)
  const { fbp, fbc } = readMetaCookies(cookie, fbclid)
  return { fbp, fbc, fbclid }
}

function installLocalPixel(): void {
  const host = pixelGlobal()
  if (host.__rexiMetaPixelLoaded) {
    return
  }
  host.__eventos = host.__eventos ?? []
  const eventos = host.__eventos
  host.fbq = (...args: unknown[]) => {
    eventos.push({ command: args[0], event: args[1], params: args[2] })
  }
  host.fbq('init', META_PIXEL_ID)
  host.fbq('track', 'PageView')
  host.__rexiMetaPixelLoaded = true
}

export function bootPixel(): void {
  if (!hasMarketingConsent()) {
    return
  }
  const hostname = typeof window === 'undefined' ? '' : window.location.hostname
  if (isLocalHost(hostname)) {
    installLocalPixel()
    return
  }
  loadMetaPixel(META_PIXEL_ID)
}
