import { hasMarketingConsent } from '../domain/cookieConsent'
import { getWindowFbq } from '../domain/quizTracking'

type Fbq = NonNullable<ReturnType<typeof getWindowFbq>>

interface FunnelGlobal {
  __rexiFiredEvents?: Set<string>
}

function firedEvents(): Set<string> {
  const host = globalThis as unknown as FunnelGlobal
  if (!host.__rexiFiredEvents) {
    host.__rexiFiredEvents = new Set<string>()
  }
  return host.__rexiFiredEvents
}

interface EventoCarga {
  readonly nombre: string
  readonly params?: Record<string, unknown>
  readonly estandar: boolean
}

function emit(fbq: Fbq, carga: EventoCarga): void {
  const command = carga.estandar ? 'track' : 'trackCustom'
  if (carga.params) {
    fbq(command, carga.nombre, carga.params)
    return
  }
  fbq(command, carga.nombre)
}

export function evento(nombre: string, params?: Record<string, unknown>, estandar = false): void {
  if (!hasMarketingConsent()) {
    return
  }
  const fbq = getWindowFbq()
  if (!fbq) {
    return
  }
  const fired = firedEvents()
  if (fired.has(nombre)) {
    return
  }
  fired.add(nombre)
  emit(fbq, { nombre, params, estandar })
}
