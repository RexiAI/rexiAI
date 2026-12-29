import { hasMarketingConsent } from './cookieConsent.js'
import { META_PIXEL_ID } from './quizMetaEvents.js'

export const META_PIXEL_SCRIPT_URL = 'https://connect.facebook.net/en_US/fbevents.js'

interface FbqCallable {
  (...args: unknown[]): void
  callMethod?: (...args: unknown[]) => void
  push?: (...args: unknown[]) => void
  loaded?: boolean
  version?: string
  queue?: unknown[][]
}

interface ScriptElementLike {
  async: boolean
  src: string
}

interface DomDocumentLike {
  head: { appendChild: (node: ScriptElementLike) => unknown }
  querySelector: (selector: string) => unknown
  createElement: (tag: string) => ScriptElementLike
}

interface MetaPixelGlobal {
  fbq?: FbqCallable
  _fbq?: FbqCallable
  __rexiMetaPixelLoaded?: boolean
  document?: DomDocumentLike
}

function ensureFbqStub(win: MetaPixelGlobal): FbqCallable {
  if (typeof win.fbq === 'function') {
    return win.fbq
  }
  const stub: FbqCallable = (...args: unknown[]) => {
    if (stub.callMethod) {
      stub.callMethod(...args)
      return
    }
    stub.queue?.push(args)
  }
  stub.push = stub
  stub.loaded = true
  stub.version = '2.0'
  stub.queue = []
  win.fbq = stub
  if (!win._fbq) {
    win._fbq = stub
  }
  return stub
}

function injectPixelScript(doc: DomDocumentLike): void {
  if (doc.querySelector(`script[src="${META_PIXEL_SCRIPT_URL}"]`)) {
    return
  }
  const script = doc.createElement('script')
  script.async = true
  script.src = META_PIXEL_SCRIPT_URL
  doc.head.appendChild(script)
}

export function loadMetaPixel(pixelId = META_PIXEL_ID): boolean {
  if (!hasMarketingConsent()) {
    return false
  }
  const win = globalThis as unknown as MetaPixelGlobal
  if (!win.document) {
    return false
  }
  if (win.__rexiMetaPixelLoaded) {
    return true
  }
  const fbq = ensureFbqStub(win)
  injectPixelScript(win.document)
  fbq('init', pixelId)
  fbq('track', 'PageView')
  win.__rexiMetaPixelLoaded = true
  return true
}
