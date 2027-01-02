// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { cleanup, render, screen } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import App from '../App'
import { resolveFunnelRequestUrl, resolveFunnelRoute } from '../funnel/routes'

interface VercelRewrite {
  source: string
  destination: string
}

interface VercelConfig {
  rewrites?: VercelRewrite[]
}

function setPathname(pathname: string): void {
  window.history.pushState({}, '', pathname)
}

afterEach(() => {
  cleanup()
  setPathname('/')
})

describe('AC-039-01: Legal routes HTTP 200 in production and local preview', () => {
  it('AC-039-01 — Vercel config rewrites all legal paths to / (cleanUrls-compatible) ahead of catch-all and after /api rewrites', () => {
    const raw = readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8')
    const config = JSON.parse(raw) as VercelConfig
    const rewrites = config.rewrites ?? []

    const apiSubmissionsIdx = rewrites.findIndex(
      (r) => r.source === '/api/submissions/:id' && r.destination === '/api/submissions?id=:id'
    )
    const apiAdminIdx = rewrites.findIndex(
      (r) => r.source === '/api/admin/:path*' && r.destination === '/api/admin?route=:path*'
    )
    const catchAllIdx = rewrites.findIndex((r) => r.source === '/(.*)' && r.destination === '/')

    expect(apiSubmissionsIdx).toBeGreaterThanOrEqual(0)
    expect(apiAdminIdx).toBeGreaterThanOrEqual(0)
    expect(catchAllIdx).toBeGreaterThan(apiAdminIdx)

    for (const legalPath of ['/privacy', '/privacidad', '/legal', '/aviso-legal']) {
      const idx = rewrites.findIndex((r) => r.source === legalPath && r.destination === '/')
      expect(idx, `missing explicit rewrite for ${legalPath}`).toBeGreaterThan(apiAdminIdx)
      expect(idx, `rewrite for ${legalPath} must precede catch-all`).toBeLessThan(catchAllIdx)
    }
  })

  it('AC-039-02 — Local Vite funnel route resolver maps legal paths to /index.html and preserves funnel routes', () => {
    expect(resolveFunnelRequestUrl('/privacy')).toBe('/index.html')
    expect(resolveFunnelRequestUrl('/privacidad')).toBe('/index.html')
    expect(resolveFunnelRequestUrl('/legal')).toBe('/index.html')
    expect(resolveFunnelRequestUrl('/aviso-legal')).toBe('/index.html')
    expect(resolveFunnelRequestUrl('/aviso-legal/')).toBe('/index.html')
    expect(resolveFunnelRequestUrl('/legal?lang=en')).toBe('/index.html?lang=en')

    expect(resolveFunnelRequestUrl('/quiz')).toBe('/quiz.html')
    expect(resolveFunnelRequestUrl('/result')).toBe('/result.html')
    expect(resolveFunnelRequestUrl('/resultado')).toBe('/result.html')
    expect(resolveFunnelRequestUrl('/thank-you')).toBe('/thank-you.html')
    expect(resolveFunnelRequestUrl('/gracias')).toBe('/thank-you.html')
    expect(resolveFunnelRoute('/unknown')).toBeNull()
  })

  it.each(['/privacy', '/privacy/', '/privacidad', '/privacidad/'])(
    'AC-039-03 — SPA renders <Privacy /> on %s without rendering Landing',
    (pathname) => {
      setPathname(pathname)
      render(createElement(App))

      const heading = screen.getByRole('heading', { level: 1 })
      expect(heading.textContent?.trim().length).toBeGreaterThan(0)
      expect(document.querySelector('#hero')).toBeNull()
      expect(document.querySelector('#booking')).toBeNull()
    }
  )

  it.each(['/legal', '/legal/', '/aviso-legal', '/aviso-legal/'])(
    'AC-039-04 — SPA renders <LegalNotice /> on %s without rendering Landing',
    (pathname) => {
      setPathname(pathname)
      render(createElement(App))

      const heading = screen.getByRole('heading', { level: 1 })
      expect(heading.textContent?.trim().length).toBeGreaterThan(0)
      expect(document.querySelector('#hero')).toBeNull()
      expect(document.querySelector('#booking')).toBeNull()
    }
  )
})
