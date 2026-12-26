import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

type Header = { key: string; value: string }
const cfg = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
  headers: { source: string; headers: Header[] }[]
  rewrites: unknown[]
}

describe('AC-027-25 AC-027-26 SEC-027-05 browser security headers', () => {
  const rule = cfg.headers.find((h) => h.source === '/(.*)')
  const value = (k: string) => rule?.headers.find((h) => h.key === k)?.value

  it('sets hardening headers on every path', () => {
    expect(value('X-Content-Type-Options')).toBe('nosniff')
    expect(value('X-Frame-Options')).toBe('DENY')
    expect(value('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
    expect(value('Permissions-Policy')).toContain('camera=()')
  })

  it('CSP forbids framing, plugins and foreign base/form targets', () => {
    const csp = value('Content-Security-Policy') ?? ''
    expect(csp).toContain("frame-ancestors 'none'")
    expect(csp).toContain("object-src 'none'")
    expect(csp).toContain("base-uri 'self'")
    expect(csp).toContain('form-action')
  })

  it('keeps the SPA rewrite', () => {
    expect(cfg.rewrites).toContainEqual({ source: '/(.*)', destination: '/index.html' })
  })
})
