import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App, { isLoginPath } from '../App'
import * as quizTracking from '../domain/quizTracking'
import { Login } from '../pages/Login'

function jsonResponse(status: number, body?: unknown): Response {
  if (status === 204) {
    return new Response(null, { status: 204 })
  }
  return new Response(JSON.stringify(body ?? {}), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function listFiles(dir: string): string[] {
  const results: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry)
    if (statSync(full).isDirectory()) {
      results.push(...listFiles(full))
    } else {
      results.push(full)
    }
  }
  return results
}

function setPathname(pathname: string): void {
  window.history.pushState({}, '', pathname)
}

describe('AC-031 Task 6 — /login route and tabbed admin panel', () => {
  beforeEach(() => {
    setPathname('/login')
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    setPathname('/')
  })

  it('AC-031-29: /login matched with trailing slash tolerated; / and /loginx are false', () => {
    setPathname('/login/')
    expect(isLoginPath()).toBe(true)
    setPathname('/login')
    expect(isLoginPath()).toBe(true)
    setPathname('/')
    expect(isLoginPath()).toBe(false)
    setPathname('/loginx')
    expect(isLoginPath()).toBe(false)
  })

  it('AC-031-30: unauthenticated /login shows Usuario and Contraseña form, no tablist, no CookieConsentBanner, no captureAttribution', async () => {
    const captureSpy = vi.spyOn(quizTracking, 'captureAttribution')
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      jsonResponse(401, { error: { code: 'UNAUTHORIZED' } })
    )

    render(createElement(App))

    expect(await screen.findByLabelText('Usuario')).toBeTruthy()
    expect(screen.getByLabelText('Contraseña')).toBeTruthy()
    expect(screen.queryByRole('tablist')).toBeNull()
    expect(screen.queryByRole('dialog', { name: /cookie|privacidad/i })).toBeNull()
    expect(captureSpy).not.toHaveBeenCalled()
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex')
  })

  it('AC-031-31: failed login shows one generic error that names neither field', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(401))
      .mockResolvedValueOnce(jsonResponse(401, { error: { code: 'INVALID_CREDENTIALS' } }))

    render(createElement(Login))

    fireEvent.change(await screen.findByLabelText('Usuario'), { target: { value: 'admin' } })
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'wrong' } })
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toBeTruthy()
    expect(alert.textContent?.toLowerCase()).not.toContain('usuario')
    expect(alert.textContent?.toLowerCase()).not.toContain('contraseña')
  })

  it('AC-031-32: authenticated session shows tablist with first tab aria-selected="true"', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(200, { username: 'admin' }))
      .mockResolvedValueOnce(jsonResponse(200, []))

    render(createElement(Login))

    const tablist = await screen.findByRole('tablist')
    expect(tablist).toBeTruthy()
    const tabs = screen.getAllByRole('tab')
    expect(tabs.length).toBeGreaterThanOrEqual(4)
    expect(tabs[0]?.getAttribute('aria-selected')).toBe('true')
    expect(tabs[1]?.getAttribute('aria-selected')).toBe('false')
  })

  it('AC-031-33: ArrowRight moves selection to the second tab', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(200, { username: 'admin' }))
      .mockResolvedValueOnce(jsonResponse(200, []))
      .mockResolvedValueOnce(jsonResponse(200, { calendarUrl: 'https://cal.example.com/owner' }))

    render(createElement(Login))

    const tabs = await screen.findAllByRole('tab')
    tabs[0]?.focus()
    fireEvent.keyDown(tabs[0]!, { key: 'ArrowRight' })

    expect(tabs[1]?.getAttribute('aria-selected')).toBe('true')
    expect(tabs[0]?.getAttribute('aria-selected')).toBe('false')
    expect(await screen.findByTitle('Reservar cal.diy')).toBeTruthy()
  })

  it('AC-031-34: clicking Cerrar sesión calls /api/admin/logout and returns to login form', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(200, { username: 'admin' }))
      .mockResolvedValueOnce(jsonResponse(200, []))
      .mockResolvedValueOnce(jsonResponse(204))

    render(createElement(Login))

    const logoutBtn = await screen.findByRole('button', { name: 'Cerrar sesión' })
    fireEvent.click(logoutBtn)

    await waitFor(() => {
      expect(screen.getByLabelText('Usuario')).toBeTruthy()
    })
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/admin/logout',
      expect.objectContaining({ method: 'POST' })
    )
  })

  it('AC-031-35: no public file under src/ references "/login" and vercel.json sets X-Robots-Tag', () => {
    const root = process.cwd()
    const allowed = new Set([
      path.join(root, 'src/pages/routing.ts'),
      path.join(root, 'src/App.tsx'),
      path.join(root, 'src/pages/Login.tsx'),
    ])
    const routePattern = /['"`]\/login(?:\/|['"`])/
    const offenders: string[] = []
    for (const file of listFiles(path.join(root, 'src'))) {
      if (file.includes(`${path.sep}__tests__${path.sep}`) || allowed.has(file)) {
        continue
      }
      if (routePattern.test(readFileSync(file, 'utf8'))) {
        offenders.push(path.relative(root, file))
      }
    }
    expect(offenders).toEqual([])

    const vercel = JSON.parse(readFileSync(path.join(root, 'vercel.json'), 'utf8')) as {
      headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>
    }
    const loginRule = vercel.headers.find((h) => h.source === '/login')
    expect(loginRule?.headers).toContainEqual({ key: 'X-Robots-Tag', value: 'noindex, nofollow' })

    const css = readFileSync(path.join(root, 'src/components/admin/adminPanel.css'), 'utf8')
    expect(css).toContain('linear-gradient')
    expect(css).toContain('var(--color-accent)')
    expect(css).toContain('var(--color-accent-hover)')
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
  })
})
