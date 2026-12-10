// AC-023-05: the legal name is in the static HTML, injected at build time.
import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { injectLegalName } from '../../vite.legal-html'

const html = readFileSync('index.html', 'utf8')

describe('static html', () => {
  it('AC-023-05-01 noscript outside #root carries the name token and /legal link', () => {
    const noscript = /<noscript>([\s\S]*?)<\/noscript>/.exec(html)?.[1] ?? ''
    expect(noscript).toContain('%VITE_LEGAL_NAME%')
    expect(noscript).toContain('href="/legal"')
    expect(html.indexOf('<noscript>')).toBeGreaterThan(html.indexOf('<div id="root"></div>'))
    expect(html).not.toContain('Daniel Bueno')
  })
  it('unit: token replaced from env, placeholder when blank', () => {
    expect(injectLegalName(html, { VITE_LEGAL_NAME: 'Ana Ruiz' })).toContain('Ana Ruiz')
    const blank = injectLegalName(html, { VITE_LEGAL_NAME: ' ' })
    expect(blank).toContain('«NOMBRE Y APELLIDOS»')
    expect(blank).not.toContain('%VITE_LEGAL_NAME%')
  })
})
