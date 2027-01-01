import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Footer } from '../components/Footer'
import { QuizFooter } from '../components/quiz/QuizFooter'
import { I18nProvider } from '../i18n/I18nContext'

function listFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  const entries: string[] = []
  for (const name of readdirSync(dir)) {
    const fullPath = join(dir, name)
    if (statSync(fullPath).isDirectory()) {
      if (name === '__tests__') continue
      entries.push(...listFiles(fullPath))
    } else if (/\.(ts|tsx|js|jsx|html)$/.test(name)) {
      entries.push(fullPath)
    }
  }
  return entries
}

describe('AC-060-09..10: Footer and QuizFooter dynamic copyright year', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('AC-060-09: main site Footer renders 2027 and rolls over to 2028 dynamically', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-01T12:00:00Z'))

    const { unmount } = render(
      <I18nProvider>
        <Footer />
      </I18nProvider>
    )
    expect(screen.getByRole('contentinfo').textContent).toContain('© 2027 RexiAI.')
    unmount()

    vi.setSystemTime(new Date('2028-01-01T00:01:00Z'))
    render(
      <I18nProvider>
        <Footer />
      </I18nProvider>
    )
    expect(screen.getByRole('contentinfo').textContent).toContain('© 2028 RexiAI.')
  })

  it('AC-060-10: QuizFooter renders 2027 and rolls over to 2028 with no hardcoded copyright years', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-01T12:00:00Z'))

    const { unmount } = render(<QuizFooter />)
    expect(screen.getByRole('contentinfo').textContent).toContain('© 2027 RexiAI.')
    unmount()

    vi.setSystemTime(new Date('2028-01-01T00:01:00Z'))
    render(<QuizFooter />)
    expect(screen.getByRole('contentinfo').textContent).toContain('© 2028 RexiAI.')

    const targets = [...listFiles(join(process.cwd(), 'src')), join(process.cwd(), 'index.html')]
    for (const file of targets) {
      if (existsSync(file)) {
        expect(readFileSync(file, 'utf8'), file).not.toMatch(/©\s*202[4-7]/)
      }
    }
  })
})
