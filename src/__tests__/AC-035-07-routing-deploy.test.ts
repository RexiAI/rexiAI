import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { cleanup, render, screen } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App from '../App'
import { resolveFunnelRequestUrl, resolveFunnelRoute } from '../funnel/routes'
import { isQuizPath, isResultadoPath, isResultPath, isSuccessPath } from '../pages/routing'

const ROOT = process.cwd()

function atPath(pathname: string): void {
  Object.defineProperty(window, 'location', {
    value: new URL(`https://www.rexi-ai.com${pathname}`),
    writable: true,
    configurable: true,
  })
}

function runBuild(): void {
  execFileSync(path.resolve(ROOT, 'node_modules/.bin/tsc'), ['-b'], {
    cwd: ROOT,
    stdio: 'pipe',
  })
  execFileSync(path.resolve(ROOT, 'node_modules/.bin/vite'), ['build'], {
    cwd: ROOT,
    stdio: 'pipe',
  })
}

describe('AC-035 Task 7 — rutas, build y retirada del embudo React', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('rexi-locale', 'es')
    atPath('/')
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    atPath('/')
  })

  it('AC-035-37 — vercel.json sirve las páginas estáticas con clean URLs', () => {
    const cfg = JSON.parse(readFileSync(path.resolve(ROOT, 'vercel.json'), 'utf8')) as {
      cleanUrls: boolean
      trailingSlash: boolean
      crons?: unknown
      redirects: { source: string; destination: string; permanent: boolean }[]
      headers: { source: string; headers: { key: string; value: string }[] }[]
      rewrites: { source: string; destination: string }[]
    }
    expect(cfg.cleanUrls).toBe(true)
    expect(cfg.trailingSlash).toBe(false)
    expect(cfg.crons).toBeUndefined()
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
    const allHeaders = cfg.headers.find((rule) => rule.source === '/(.*)')
    const header = (key: string): string | undefined =>
      allHeaders?.headers.find((item) => item.key === key)?.value
    expect(header('X-Content-Type-Options')).toBe('nosniff')
    expect(header('X-Frame-Options')).toBe('DENY')
    expect(header('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
    expect(header('Permissions-Policy')).toContain('camera=()')
    expect(header('Content-Security-Policy')).toContain("frame-ancestors 'none'")
    expect(cfg.headers.some((rule) => rule.source === '/login')).toBe(true)
    expect(cfg.rewrites).toContainEqual({
      source: '/api/submissions/:id',
      destination: '/api/submissions?id=:id',
    })
    expect(cfg.rewrites).toContainEqual({
      source: '/api/admin/:path*',
      destination: '/api/admin?route=:path*',
    })
    expect(cfg.rewrites).toContainEqual({ source: '/(.*)', destination: '/' })
  })

  it('AC-035-38 — el build emite las tres páginas', () => {
    const viteConfig = readFileSync(path.resolve(ROOT, 'vite.config.ts'), 'utf8')
    expect(viteConfig).toContain("quiz: 'quiz.html'")
    expect(viteConfig).toContain("result: 'result.html'")
    expect(viteConfig).toContain("thankYou: 'thank-you.html'")
    runBuild()
    for (const file of ['index.html', 'quiz.html', 'result.html', 'thank-you.html']) {
      expect(existsSync(path.resolve(ROOT, 'dist', file)), file).toBe(true)
    }
    expect(existsSync(path.resolve(ROOT, 'dist/resultado.html'))).toBe(false)
    expect(existsSync(path.resolve(ROOT, 'dist/gracias.html'))).toBe(false)
    const quizHtml = readFileSync(path.resolve(ROOT, 'dist/quiz.html'), 'utf8')
      .replace(/\s+/g, ' ')
      .trim()
    expect(quizHtml).toMatch(/<h1[^>]*>[^<]*<span[^>]*>Descubre/)
    expect(quizHtml).toContain('Descubre qué exposición tienen tus datos')
  }, 120000)

  it('AC-035-39 — las rutas locales coinciden con producción', () => {
    expect(resolveFunnelRoute('/quiz')).toBe('/quiz.html')
    expect(resolveFunnelRoute('/quiz/')).toBe('/quiz.html')
    for (const route of ['/resultado', '/resultado/', '/result', '/result/']) {
      expect(resolveFunnelRoute(route)).toBe('/result.html')
    }
    for (const route of ['/thank-you', '/thank-you/', '/gracias', '/gracias/']) {
      expect(resolveFunnelRoute(route)).toBe('/thank-you.html')
    }
    for (const route of ['/privacy', '/privacidad', '/legal', '/aviso-legal']) {
      expect(resolveFunnelRoute(route)).toBe('/index.html')
    }
    for (const route of ['/', '/login', '/booking/success']) {
      expect(resolveFunnelRoute(route)).toBeNull()
    }
    expect(resolveFunnelRequestUrl('/quiz?utm_source=meta')).toBe('/quiz.html?utm_source=meta')
    expect(resolveFunnelRequestUrl('/result/')).toBe('/result.html')
    expect(resolveFunnelRequestUrl('/thank-you/')).toBe('/thank-you.html')
    expect(resolveFunnelRequestUrl('/')).toBeNull()

    const viteConfig = readFileSync(path.resolve(ROOT, 'vite.config.ts'), 'utf8')
    expect(viteConfig).toContain('resolveFunnelRequestUrl')
    expect(viteConfig).toContain('configureServer')
    expect(viteConfig).toContain('configurePreviewServer')
  })

  it('AC-035-40 — la SPA deja de renderizar el embudo antiguo', () => {
    const appSource = readFileSync(path.resolve(ROOT, 'src/App.tsx'), 'utf8')
    expect(appSource).not.toContain('pages/Quiz')
    expect(appSource).not.toContain('pages/Resultado')
    expect(appSource).not.toMatch(/<Quiz\b/)
    expect(appSource).not.toMatch(/<Resultado\b/)
    expect(typeof isQuizPath).toBe('function')
    expect(typeof isResultPath).toBe('function')
    expect(typeof isResultadoPath).toBe('function')
    expect(typeof isSuccessPath).toBe('function')

    atPath('/quiz')
    const quiz = render(createElement(App))
    expect(screen.queryByText(/Pregunta 1 de 5/i)).not.toBeInTheDocument()
    expect(quiz.container.querySelector('a.hero-cta--primary')).toBeTruthy()
    cleanup()

    atPath('/resultado')
    const resultado = render(createElement(App))
    expect(screen.queryByText(/Las 4 áreas de exposición evaluadas/i)).not.toBeInTheDocument()
    expect(resultado.container.querySelector('a.hero-cta--primary')).toBeTruthy()
    cleanup()

    atPath('/privacidad')
    render(createElement(App))
    expect(
      screen.getByRole('heading', { level: 1, name: 'Política de Privacidad' })
    ).toBeInTheDocument()
    cleanup()

    atPath('/legal')
    render(createElement(App))
    expect(screen.getByRole('heading', { level: 1, name: 'Aviso legal' })).toBeInTheDocument()
    cleanup()

    atPath('/booking/success')
    render(createElement(App))
    expect(screen.getByRole('heading', { level: 1, name: 'Reserva recibida' })).toBeInTheDocument()
  })

  it('AC-035-41 — README y llamadas a la acción', () => {
    const readme = readFileSync(path.resolve(ROOT, 'README.md'), 'utf8')
    expect(readme).toContain('/quiz')
    expect(readme).toContain('/result')
    expect(readme).toContain('/thank-you')
    expect(readme).toContain('anteriores/')
    expect(readme).toMatch(/no se publica|not published/i)
    expect(readme).toContain('npm run dev')

    const { container } = render(createElement(App))
    expect(container.querySelector('a.hero-cta--primary')?.getAttribute('href')).toBe('/quiz')
    for (const cta of Array.from(container.querySelectorAll('a.pricing__cta'))) {
      expect(cta.getAttribute('href')).toBe('/quiz')
    }
  })
})
