import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { handleQuizSubmit } from '../../api/quiz-submit'

function createMockRes() {
  let statusCode = 0
  let body: unknown = null
  const res = {
    status(code: number) {
      statusCode = code
      return res
    },
    json(payload: unknown) {
      body = payload
    },
  }
  return { res, getStatus: () => statusCode, getBody: () => body }
}

const VALID_BODY = {
  nombre: 'Ana',
  empresa: 'Acme SL',
  email: 'ana@acme.es',
  telefono: '+34 600 123 456',
  rol: 'yo',
  score: 95,
  encaja: true,
  nivel: 'critico',
  horas_anuales: 576,
  dias_laborables_anuales: 72,
  coste_oportunidad: 28800,
  answers: { entorno: 'm365', empleados: '50_150' },
  locale: 'es',
}

function collectFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      out.push(...collectFiles(full))
    } else {
      out.push(full)
    }
  }
  return out
}

function collectSourceFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      if (entry === '__tests__') continue
      out.push(...collectSourceFiles(full))
    } else if (/\.(ts|tsx|html)$/.test(entry)) {
      out.push(full)
    }
  }
  return out
}

describe('AC-033 Task 7 — Remove direct Meta CAPI from Vercel and update docs', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('AC-033-35: valid submission never calls Meta CAPI', async () => {
    process.env.RESEND_API_KEY = 're_test_key'
    process.env.RESEND_FROM = 'RexiAI <info@rexi-ai.com>'
    process.env.OPERATOR_EMAIL = 'ops@rexi-ai.com'
    process.env.MAKE_QUIZ_WEBHOOK_URL = 'https://hook.make.example/quiz'
    process.env.META_CAPI_TOKEN = 'capi_test_token'
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, text: async () => '' })
    const out = createMockRes()

    await handleQuizSubmit({ method: 'POST', body: VALID_BODY }, out.res, fetchMock)

    expect(out.getStatus()).toBe(200)
    expect(fetchMock).toHaveBeenCalledTimes(3)
    for (const [url] of fetchMock.mock.calls) {
      expect(url).not.toContain('graph.facebook.com')
      expect(url).not.toContain('facebook.com')
      expect(url).not.toContain('/events')
    }
  })

  it('AC-033-36: Meta CAPI module and references are deleted', () => {
    const apiDir = resolve(process.cwd(), 'api')
    expect(existsSync(resolve(apiDir, '_lib/quiz/metaCapi.ts'))).toBe(false)

    const matches: string[] = []
    for (const file of collectFiles(apiDir)) {
      const content = readFileSync(file, 'utf8')
      for (const needle of ['graph.facebook.com', 'META_CAPI_TOKEN', 'metaCapi']) {
        if (content.includes(needle)) {
          matches.push(`${file}: ${needle}`)
        }
      }
    }
    expect(matches).toEqual([])
  })

  it('AC-033-37: .env.example and README document the new flow', () => {
    const envExample = readFileSync(resolve(process.cwd(), '.env.example'), 'utf8')
    const readme = readFileSync(resolve(process.cwd(), 'README.md'), 'utf8')

    expect(envExample).not.toContain('META_CAPI_TOKEN')
    expect(readme).not.toContain('META_CAPI_TOKEN')
    expect(envExample).toContain('META_PIXEL_ID')
    expect(readme).toMatch(/Make/)
    expect(readme).toMatch(/CRM\/Meta orchestrator/)
    expect(readme).toMatch(/Resend/)
    expect(readme).toMatch(/operator/i)
    expect(readme).toMatch(/visitor diagnostic/i)
  })

  it('AC-033-38: browser pixel and front-end Meta events are untouched', () => {
    const indexHtml = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8')
    expect(indexHtml).toContain('<noscript>')
    expect(indexHtml).not.toContain('CompleteRegistration')
    expect(indexHtml).not.toContain('connect.facebook.net')

    const loader = readFileSync(resolve(process.cwd(), 'src/domain/metaPixelLoader.ts'), 'utf8')
    expect(loader).toContain('https://connect.facebook.net/en_US/fbevents.js')
    expect(loader).toContain("fbq('init', pixelId)")
    expect(loader).toContain("fbq('track', 'PageView')")

    const tracking = readFileSync(resolve(process.cwd(), 'src/domain/quizTracking.ts'), 'utf8')
    expect(tracking).toContain('InitiateCheckout')
    const metaEvents = readFileSync(
      resolve(process.cwd(), 'src/domain/quizMetaEvents.ts'),
      'utf8'
    )
    expect(metaEvents).toContain('InitiateCheckout')
    expect(metaEvents).toContain('VeCalendario')

    const matches: string[] = []
    for (const file of collectSourceFiles(resolve(process.cwd(), 'src'))) {
      if (readFileSync(file, 'utf8').includes('CompleteRegistration')) {
        matches.push(file)
      }
    }
    expect(matches).toEqual([])
  })
})
