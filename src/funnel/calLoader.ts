export interface CalCallable {
  (...args: unknown[]): void
  q?: unknown[][]
  ns?: Record<string, CalCallable>
  loaded?: boolean
}

interface CalWindow {
  Cal?: CalCallable
}

function calWindow(): CalWindow {
  return globalThis as unknown as CalWindow
}

function ensureCalScript(): void {
  if (document.querySelector('script[src="https://app.cal.com/embed/embed.js"]')) {
    return
  }
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://app.cal.com/embed/embed.js'
  document.head.appendChild(script)
}

function initCalNamespace(cal: CalCallable, namespace: string, args: unknown[]): void {
  const api = ((...apiArgs: unknown[]) => {
    api.q?.push(apiArgs)
  }) as CalCallable
  api.q = []
  cal.ns![namespace] = cal.ns![namespace] ?? api
  cal.ns![namespace].q!.push(args)
  cal.q!.push(['initNamespace', namespace])
}

function dispatchCalCall(cal: CalCallable, args: unknown[]): void {
  if (!cal.loaded) {
    cal.loaded = true
    cal.ns = cal.ns ?? {}
    ensureCalScript()
  }
  const [command, namespace] = args
  if (command === 'init' && typeof namespace === 'string') {
    initCalNamespace(cal, namespace, args)
    return
  }
  cal.q!.push(args)
}

export function ensureCal(): CalCallable {
  const host = calWindow()
  if (typeof host.Cal === 'function') {
    return host.Cal
  }
  const cal = ((...args: unknown[]) => dispatchCalCall(cal, args)) as CalCallable
  cal.q = []
  cal.ns = {}
  cal.loaded = false
  host.Cal = cal
  return cal
}
