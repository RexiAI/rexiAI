import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import adminHandler from '../../api/admin/[...route]'
import { handleConfig } from '../../api/_lib/admin/config'
import { handleSession } from '../../api/_lib/admin/session'
import { createSession } from '../domain/adminSession'

import { createMockRes, setAdminEnv, TEST_SESSION_SECRET } from './adminApiHarness'

const originalEnv = { ...process.env }

function cookieHeader(): Record<string, string> {
  const token = createSession('admin', TEST_SESSION_SECRET, Date.now())
  return { cookie: `admin_session=${token}` }
}

describe('AC-031 Task 5 — session and config endpoints', () => {
  beforeEach(() => {
    setAdminEnv()
  })

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  it('AC-031-24: valid cookie returns the username with Cache-Control no-store', () => {
    const { res, captured } = createMockRes()
    handleSession({ method: 'GET', headers: cookieHeader() }, res)
    expect(captured.status).toBe(200)
    expect(captured.body).toEqual({ username: 'admin' })
    expect(captured.headers['cache-control']).toBe('no-store')
  })

  it('AC-031-25: session without a cookie is 401', () => {
    const { res, captured } = createMockRes()
    handleSession({ method: 'GET', headers: {} }, res)
    expect(captured.status).toBe(401)
  })

  it('AC-031-26: config returns the calendar URL for an authenticated request', () => {
    setAdminEnv({ ADMIN_CALENDAR_URL: 'https://cal.diy/owner' })
    const { res, captured } = createMockRes()
    handleConfig({ method: 'GET', headers: cookieHeader() }, res)
    expect(captured.status).toBe(200)
    expect(captured.body).toEqual({ calendarUrl: 'https://cal.diy/owner' })
  })

  it('AC-031-27: config requires auth and leaks no calendarUrl', () => {
    const { res, captured } = createMockRes()
    handleConfig({ method: 'GET', headers: {} }, res)
    expect(captured.status).toBe(401)
    expect(captured.body).not.toHaveProperty('calendarUrl')
  })

  it('AC-031-28: non-https or missing calendar URL is 503 ADMIN_CALENDAR_NOT_CONFIGURED', () => {
    for (const value of ['http://cal.diy/owner', undefined]) {
      setAdminEnv({ ADMIN_CALENDAR_URL: value })
      const { res, captured } = createMockRes()
      handleConfig({ method: 'GET', headers: cookieHeader() }, res)
      expect(captured.status).toBe(503)
      expect(captured.body).toEqual({
        error: { code: 'ADMIN_CALENDAR_NOT_CONFIGURED', message: expect.any(String) },
      })
    }
  })

  it('dispatcher routes session and config', async () => {
    const session = createMockRes()
    await adminHandler(
      { method: 'GET', query: { route: ['session'] }, headers: cookieHeader() },
      session.res
    )
    expect(session.captured.status).toBe(200)

    const config = createMockRes()
    await adminHandler(
      { method: 'GET', query: { route: ['config'] }, headers: cookieHeader() },
      config.res
    )
    expect(config.captured.status).toBe(200)
  })
})
