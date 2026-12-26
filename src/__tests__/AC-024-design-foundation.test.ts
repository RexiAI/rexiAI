import { describe, expect, it } from 'vitest'

import { repoFile } from './landing-harness'

function cssRule(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = new RegExp(`(?:^|\\}|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`, 'm').exec(css)
  return match?.[1] ?? ''
}

describe('AC-024-01: B2B CSS design tokens, typography, and visual foundation', () => {
  it('AC-024-01: Locked B2B palette, accent, and structured corner-radius tokens exist in index.css', () => {
    const css = repoFile('src/index.css')
    expect(css).toContain('--color-accent: #0f3d5e')
    expect(css).toContain('--color-accent-hover: #0a2a42')
    expect(css).toContain('--color-accent-tint: #f0f5f9')
    expect(css).toContain('--color-accent-border: #c9dae7')
    expect(css).toContain('--color-ink-900: #0f172a')
    expect(css).toContain('--color-ink-700: #334155')
    expect(css).toContain('--color-ink-600: #475569')
    expect(css).toContain('--color-ink-500: #64748b')
    expect(css).toContain('--color-border-200: #e2e8f0')
    expect(css).toContain('--color-surface-50: #f8fafc')
    expect(css).toContain('--color-white: #ffffff')
    expect(css).toContain('--radius-sm: 6px')
    expect(css).toContain('--radius-md: 8px')
    expect(css).toContain('--radius-lg: 12px')
  })

  it('AC-024-02: Primary CTAs use the B2B accent token, structured radius, and 44px minimum touch target', () => {
    const appCss = repoFile('src/App.css')

    const primaryHero = cssRule(appCss, '.hero-cta--primary')
    const secondaryHero = cssRule(appCss, '.hero-cta--secondary')
    const contactCta = cssRule(appCss, '.contact__cta')
    const faqSummary = cssRule(appCss, '.faq__summary')
    const bookingPrimary = cssRule(appCss, '.booking-cta-card__primary')

    expect(bookingPrimary).toContain('var(--color-accent)')
    expect(bookingPrimary).toContain('var(--color-white)')
    expect(appCss).toMatch(
      /\.booking-cta-card__primary,\s*\n?\.booking-cta-card__secondary\s*\{[^}]*min-height:\s*44px/s
    )
    expect(appCss).toMatch(
      /\.booking-cta-card__primary,\s*\n?\.booking-cta-card__secondary\s*\{[^}]*border-radius:\s*var\(--radius-md\)/s
    )

    for (const rule of [primaryHero, contactCta]) {
      expect(rule).toContain('var(--color-accent)')
      expect(rule).toContain('var(--color-white)')
      expect(rule).toContain('var(--radius-md)')
      expect(rule).not.toContain('var(--radius-full)')
      expect(rule).toMatch(/min-height:\s*44px/)
    }

    expect(secondaryHero).toMatch(/min-height:\s*44px/)
    expect(secondaryHero).toContain('var(--radius-md)')
    expect(faqSummary).toMatch(/min-height:\s*44px/)

    expect(appCss).toMatch(/:focus-visible[\s\S]*?outline:\s*2px solid var\(--color-accent\)/)
  })

  it('AC-024-03: Reduced-motion guard and single light theme lock', () => {
    const appCss = repoFile('src/App.css')

    expect(appCss).toMatch(/@media\s*\(prefers-reduced-motion:\s*(no-preference|reduce)\)/)

    // No landing section flips to a dark inverted background mid-page
    for (const selector of [
      '.hero',
      '.services',
      '.pricing',
      '.proof',
      '.about',
      '.booking',
      '.faq',
      '.contact',
    ]) {
      const rule = cssRule(appCss, selector)
      expect(rule).not.toMatch(
        /background:\s*(var\(--color-(ink|zinc)-900\)|#0[0-9a-f]{5}|#1[0-9a-f]{5})/i
      )
    }
  })
})
