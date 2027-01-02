import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'

import { resolveFunnelRequestUrl, resolveFunnelRoute } from '../funnel/routes'

const ROOT = process.cwd()

function readProjectFile(rel: string): string {
  return readFileSync(path.resolve(ROOT, rel), 'utf8')
}

interface VercelRedirect {
  source: string
  destination: string
  permanent: boolean
}

interface VercelHeaderRule {
  source: string
  headers: { key: string; value: string }[]
}

interface VercelRewrite {
  source: string
  destination: string
}

interface VercelConfig {
  cleanUrls: boolean
  trailingSlash: boolean
  redirects: VercelRedirect[]
  headers: VercelHeaderRule[]
  rewrites: VercelRewrite[]
}

describe('AC-040 Task 1 — Entrypoints, Vite inputs, routes, and Vercel 301 redirects', () => {
  it('AC-040-01 — English HTML entrypoints exist and load English funnel scripts', () => {
    expect(existsSync(path.resolve(ROOT, 'result.html'))).toBe(true)
    expect(existsSync(path.resolve(ROOT, 'thank-you.html'))).toBe(true)
    expect(existsSync(path.resolve(ROOT, 'resultado.html'))).toBe(false)
    expect(existsSync(path.resolve(ROOT, 'gracias.html'))).toBe(false)

    const resultHtml = readProjectFile('result.html')
    const thankYouHtml = readProjectFile('thank-you.html')

    expect(resultHtml).toContain('<script type="module" src="/src/funnel/resultPage.ts"></script>')
    expect(thankYouHtml).toContain(
      '<script type="module" src="/src/funnel/thankYouPage.ts"></script>'
    )
    expect(resultHtml).toContain('<html lang="es">')
    expect(thankYouHtml).toContain('<html lang="es">')
    expect(resultHtml).toContain('<meta name="robots" content="noindex" />')
    expect(thankYouHtml).toContain('<meta name="robots" content="noindex" />')
    expect(resultHtml).toContain('id="resultado-app"')
    expect(thankYouHtml).toContain('id="gracias-app"')
  })

  it('AC-040-02 — Vite config references English funnel HTML inputs', () => {
    const viteConfig = readProjectFile('vite.config.ts')
    expect(viteConfig).toContain("result: 'result.html'")
    expect(viteConfig).toContain("thankYou: 'thank-you.html'")
    expect(viteConfig).not.toContain('resultado.html')
    expect(viteConfig).not.toContain('gracias.html')
  })

  it('AC-040-03 — Dev/preview route resolver maps canonical English and legacy Spanish funnel URLs', () => {
    for (const route of ['/result', '/result/', '/resultado', '/resultado/']) {
      expect(resolveFunnelRoute(route), route).toBe('/result.html')
    }
    for (const route of ['/thank-you', '/thank-you/', '/gracias', '/gracias/']) {
      expect(resolveFunnelRoute(route), route).toBe('/thank-you.html')
    }
    expect(resolveFunnelRequestUrl('/result?utm_source=meta')).toBe('/result.html?utm_source=meta')
    expect(resolveFunnelRequestUrl('/thank-you?ref=cal')).toBe('/thank-you.html?ref=cal')
    expect(resolveFunnelRoute('/')).toBeNull()
    expect(resolveFunnelRoute('/login')).toBeNull()
    expect(resolveFunnelRequestUrl('/login?next=/admin')).toBeNull()
  })

  it('AC-040-04 — Vercel config defines permanent 301 redirects from legacy Spanish routes to English routes', () => {
    const cfg = JSON.parse(readProjectFile('vercel.json')) as VercelConfig
    expect(cfg.redirects).toContainEqual({
      source: '/resultado',
      destination: '/result',
      permanent: true,
    })
    expect(cfg.redirects).toContainEqual({
      source: '/gracias',
      destination: '/thank-you',
      permanent: true,
    })
    expect(cfg.redirects.some((r) => r.source === '/result')).toBe(false)
    expect(cfg.redirects.some((r) => r.destination === '/resultado')).toBe(false)
  })

  it('AC-040-05 — Vercel cleanUrls, security headers, and rewrites remain intact', () => {
    const cfg = JSON.parse(readProjectFile('vercel.json')) as VercelConfig
    expect(cfg.cleanUrls).toBe(true)
    expect(cfg.trailingSlash).toBe(false)
    expect(cfg.headers.some((rule) => rule.source === '/(.*)')).toBe(true)
    expect(cfg.headers.some((rule) => rule.source === '/login')).toBe(true)
    for (const expected of [
      { source: '/api/submissions/:id', destination: '/api/submissions?id=:id' },
      { source: '/api/admin/:path*', destination: '/api/admin?route=:path*' },
      { source: '/privacy', destination: '/' },
      { source: '/privacidad', destination: '/' },
      { source: '/legal', destination: '/' },
      { source: '/aviso-legal', destination: '/' },
      { source: '/(.*)', destination: '/' },
    ]) {
      expect(cfg.rewrites).toContainEqual(expected)
    }
  })

  it('property: resolveFunnelRequestUrl preserves query strings for all canonical and legacy funnel routes', () => {
    const routes = fc.constantFrom(
      { path: '/result', target: '/result.html' },
      { path: '/resultado', target: '/result.html' },
      { path: '/thank-you', target: '/thank-you.html' },
      { path: '/gracias', target: '/thank-you.html' },
      { path: '/quiz', target: '/quiz.html' }
    )
    const query = fc.stringMatching(/^[a-z0-9_=-]{1,20}$/)

    fc.assert(
      fc.property(routes, query, ({ path: route, target }, qs) => {
        expect(resolveFunnelRequestUrl(`${route}?${qs}`)).toBe(`${target}?${qs}`)
        expect(resolveFunnelRequestUrl(`${route}/?${qs}`)).toBe(`${target}?${qs}`)
      }),
      { numRuns: 30 }
    )
  })
})
