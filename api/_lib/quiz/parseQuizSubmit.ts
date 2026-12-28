const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export interface QuizSubmitPayload {
  nombre: string
  empresa: string
  email: string
  telefono: string
  rol: string
  score: number
  encaja: boolean
  nivel: string
  horasAnuales: number
  diasLaborablesAnuales: number
  costeOportunidad: number
  disqualifyReason: string
  entornoOtro: string
  answers: Record<string, string>
  tags: string[]
  locale: 'es' | 'en'
  utmSource: string
  utmMedium: string
  utmCampaign: string
  fbclid: string
  fbp: string
  fbc: string
  eventSourceUrl: string
}

export interface NoEncajaSubmitPayload {
  nombre: string
  email: string
  mensaje: string
  disqualifyReason: string
  score: number
  entornoOtro: string
  answers: Record<string, string>
  utmSource: string
  utmCampaign: string
  eventSourceUrl: string
}

function readStr(rec: Record<string, unknown>, key: string, maxLen = 500): string {
  const val = rec[key]
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : ''
}

function readNum(rec: Record<string, unknown>, key: string): number {
  const val = rec[key]
  return typeof val === 'number' && Number.isFinite(val) ? val : 0
}

function readAnswers(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'string') out[k.slice(0, 64)] = v.trim().slice(0, 200)
  }
  return out
}

function readTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw.filter((v): v is string => typeof v === 'string').map((v) => v.trim().slice(0, 64))
}

function readBaseContact(
  body: unknown
): { rec: Record<string, unknown>; nombre: string; email: string } | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  const rec = body as Record<string, unknown>
  const nombre = readStr(rec, 'nombre', 200)
  const email = readStr(rec, 'email', 200)
  if (!nombre || !EMAIL_RE.test(email)) return null
  return { rec, nombre, email }
}

function readLocale(rec: Record<string, unknown>): 'es' | 'en' {
  return readStr(rec, 'locale', 8) === 'en' ? 'en' : 'es'
}

function readAttributionMeta(rec: Record<string, unknown>) {
  return {
    utmSource: readStr(rec, 'utm_source', 200),
    utmMedium: readStr(rec, 'utm_medium', 200),
    utmCampaign: readStr(rec, 'utm_campaign', 200),
    fbclid: readStr(rec, 'fbclid', 300),
    fbp: readStr(rec, 'fbp', 300),
    fbc: readStr(rec, 'fbc', 300),
    eventSourceUrl: readStr(rec, 'event_source_url', 500),
  }
}

export function parseQuizSubmit(body: unknown): QuizSubmitPayload | null {
  const base = readBaseContact(body)
  if (!base) return null
  const { rec, nombre, email } = base
  const score = readNum(rec, 'score')
  if (score < 0 || score > 100) return null
  return {
    nombre,
    empresa: readStr(rec, 'empresa', 200),
    email,
    telefono: readStr(rec, 'telefono', 60),
    rol: readStr(rec, 'rol', 80),
    score,
    encaja: Boolean(rec.encaja),
    nivel: readStr(rec, 'nivel', 40),
    horasAnuales: readNum(rec, 'horas_anuales'),
    diasLaborablesAnuales: readNum(rec, 'dias_laborables_anuales'),
    costeOportunidad: readNum(rec, 'coste_oportunidad'),
    disqualifyReason: readStr(rec, 'disqualify_reason', 80),
    entornoOtro: readStr(rec, 'entorno_otro', 400),
    answers: readAnswers(rec.answers),
    tags: readTags(rec.tags),
    locale: readLocale(rec),
    ...readAttributionMeta(rec),
  }
}

export function parseNoEncajaSubmit(body: unknown): NoEncajaSubmitPayload | null {
  const base = readBaseContact(body)
  if (!base) return null
  const { rec, nombre, email } = base
  const mensaje = readStr(rec, 'mensaje', 2000)
  if (!mensaje) return null
  return {
    nombre,
    email,
    mensaje,
    disqualifyReason: readStr(rec, 'disqualify_reason', 80),
    score: readNum(rec, 'score'),
    entornoOtro: readStr(rec, 'entorno_otro', 400),
    answers: readAnswers(rec.answers),
    utmSource: readStr(rec, 'utm_source', 200),
    utmCampaign: readStr(rec, 'utm_campaign', 200),
    eventSourceUrl: readStr(rec, 'event_source_url', 500),
  }
}
