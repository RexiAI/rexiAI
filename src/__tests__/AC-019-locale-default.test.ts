// AC-019 Task 1 — Spanish is the default locale (20-acceptance/AC-019-01-locale-default.md).
// Migrated to Spec 024 B2B hero copy while preserving AC-019-01..03.
import { fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { renderLanding } from './landing-harness'

function headline(): string {
  return screen.getByRole('heading', { level: 1 }).textContent ?? ''
}

describe('AC-019 default locale', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.replaceState(null, '', '/')
    document.documentElement.lang = ''
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-019-01: a first-time visitor gets Spanish', async () => {
    const { container } = await renderLanding()
    expect(headline()).toBe(es.hero.headline)
    expect(document.documentElement.lang).toBe('es')
    expect(container.textContent).not.toContain(en.hero.headline)
  })

  it('AC-019-01: an unrecognised stored value falls back to Spanish', async () => {
    localStorage.setItem('rexi-locale', 'fr')
    await renderLanding()
    expect(headline()).toBe(es.hero.headline)
    expect(document.documentElement.lang).toBe('es')
  })

  it('AC-019-02: a stored English preference is honoured', async () => {
    localStorage.setItem('rexi-locale', 'en')
    const { container } = await renderLanding()
    expect(headline()).toBe(en.hero.headline)
    expect(document.documentElement.lang).toBe('en')
    expect(container.textContent).not.toContain(es.hero.headline)
  })

  it('AC-019-01: a shareable ?lang=en wins over a stored Spanish preference', async () => {
    window.history.replaceState(null, '', '/?lang=en')
    localStorage.setItem('rexi-locale', 'es')
    await renderLanding()
    expect(headline()).toBe(en.hero.headline)
    expect(document.documentElement.lang).toBe('en')
  })

  it('AC-019-03: toggling updates lang, the URL, the title and persists the choice', async () => {
    await renderLanding()
    expect(document.documentElement.lang).toBe('es')

    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    expect(localStorage.getItem('rexi-locale')).toBe('en')
    expect(document.documentElement.lang).toBe('en')
    expect(headline()).toBe(en.hero.headline)
    expect(screen.getByText(en.hero.subtext)).toBeTruthy()
    expect(window.location.search).toBe('?lang=en')
    expect(document.title).toBe(en.head.title)

    fireEvent.click(screen.getByRole('button', { name: 'Español' }))
    expect(localStorage.getItem('rexi-locale')).toBe('es')
    expect(document.documentElement.lang).toBe('es')
    expect(headline()).toBe(es.hero.headline)
    expect(screen.getByText(es.hero.subtext)).toBeTruthy()
    expect(window.location.search).toBe('')
    expect(document.title).toBe(es.head.title)
  })
})
