import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

describe('AC-033 Task 7 — browser pixel and front-end Meta events stay untouched', () => {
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
    const metaEvents = readFileSync(resolve(process.cwd(), 'src/domain/quizMetaEvents.ts'), 'utf8')
    expect(metaEvents).toContain('InitiateCheckout')
    expect(metaEvents).toContain('VeCalendario')
  })
})
