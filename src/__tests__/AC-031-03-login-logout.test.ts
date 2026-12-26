import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import adminHandler from '../../api/admin/[...route]'
import { MemoryAttemptStore } from '../../api/_lib/admin/attemptStore'
import { handleLogin } from '../../api/_lib/admin/login'
import { handleLogout } from '../../api/_lib/admin/logout'
import { _resetRateLimit } from '../domain/rateLimit'

import {
  createMockRes,
  loginRequest,
  setAdminEnv,
  TEST_HASH,
  TEST_ORIGIN,
  TEST_PASSWORD,
  TEST_SALT,
} from './adminApiHarness'

const originalEnv = { ...process.env }

function freshStore(): MemoryAttemptStore {
  return new MemoryAttemptStore()
}

describe('AC-031 Task 3 — login / logout endpoints', () => {
  beforeEach(() => {
    setAdminEnv()
    _resetRateLimit()
  })

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  it('AC-031-11: valid credentials set the session cookie', async () => {
    const { res, captured } = createMockRes()
    await handleLogin(loginRequest({ username: 'admin', password: TEST_PASSWORD }), res, {
      store: freshStore(),
    })
    expect(captured.status).toBe(204)
    const cookie = captured.headers['set-cookie'] ?? ''
    expect(cookie).toContain('admin_session=')
    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('Secure')
    expect(cookie).toContain('SameSite=Strict')
    expect(cookie).toContain('Max-Age=28800')
  })

  it('AC-031-12: wrong password is 401 INVALID_CREDENTIALS with no cookie', async () => {
    const { res, captured } = createMockRes()
    await handleLogin(loginRequest({ username: 'admin', password: 'wrong' }), res, {
      store: freshStore(),
    })
    expect(captured.status).toBe(401)
    expect(captured.body).toEqual({
      error: { code: 'INVALID_CREDENTIALS', message: expect.any(String) },
    })
    expect(captured.headers['set-cookie']).toBeUndefined()
  })

  it('AC-031-13: wrong username produces the identical body', async () => {
    const wrongPassword = createMockRes()
    await handleLogin(loginRequest({ username: 'admin', password: 'wrong' }), wrongPassword.res, {
      store: freshStore(),
    })
    const wrongUsername = createMockRes()
    await handleLogin(
      loginRequest({ username: 'root', password: TEST_PASSWORD }),
      wrongUsername.res,
      { store: freshStore() }
    )
    expect(wrongUsername.captured.status).toBe(401)
    expect(wrongUsername.captured.body).toEqual(wrongPassword.captured.body)
  })

  it('AC-031-14: unconfigured fails closed before body parsing', async () => {
    setAdminEnv({ ADMIN_PASSWORD_HASH: undefined })
    const { res, captured } = createMockRes()
    await handleLogin(loginRequest({ username: 'admin', password: TEST_PASSWORD }), res, {
      store: freshStore(),
    })
    expect(captured.status).toBe(503)
    expect(captured.body).toEqual({
      error: { code: 'ADMIN_NOT_CONFIGURED', message: expect.any(String) },
    })
  })

  it('AC-031-15: non-POST is 405 METHOD_NOT_ALLOWED', async () => {
    const { res, captured } = createMockRes()
    await adminHandler({ method: 'GET', query: { route: ['login'] }, headers: TEST_ORIGIN }, res)
    expect(captured.status).toBe(405)
    expect(captured.body).toEqual({
      error: { code: 'METHOD_NOT_ALLOWED', message: expect.any(String) },
    })
  })

  it('AC-031-16: cross-origin request is 403 with no cookie', async () => {
    const { res, captured } = createMockRes()
    await handleLogin(
      loginRequest(
        { username: 'admin', password: TEST_PASSWORD },
        { host: 'www.rexi-ai.com', origin: 'https://evil.example' }
      ),
      res,
      { store: freshStore() }
    )
    expect(captured.status).toBe(403)
    expect(captured.headers['set-cookie']).toBeUndefined()
  })

  it('AC-031-17: logout clears the session cookie', async () => {
    const { res, captured } = createMockRes()
    handleLogout({ method: 'POST', headers: TEST_ORIGIN }, res)
    expect(captured.status).toBe(204)
    const cookie = captured.headers['set-cookie'] ?? ''
    expect(cookie).toContain('admin_session=')
    expect(cookie).toContain('Max-Age=0')
  })

  it('AC-031-18: secrets never echoed in success or failure bodies', async () => {
    const success = createMockRes()
    await handleLogin(loginRequest({ username: 'admin', password: TEST_PASSWORD }), success.res, {
      store: freshStore(),
    })
    const failure = createMockRes()
    await handleLogin(loginRequest({ username: 'admin', password: 'wrong' }), failure.res, {
      store: freshStore(),
    })
    for (const body of [success.captured.body, failure.captured.body]) {
      const text = JSON.stringify(body ?? null)
      expect(text).not.toContain(TEST_PASSWORD)
      expect(text).not.toContain(TEST_SALT)
      expect(text).not.toContain(TEST_HASH)
    }
  })

  it('dispatcher routes logout and 404s unknown subroutes', async () => {
    const logout = createMockRes()
    await adminHandler(
      { method: 'POST', headers: TEST_ORIGIN, query: { route: ['logout'] } },
      logout.res
    )
    expect(logout.captured.status).toBe(204)

    const unknown = createMockRes()
    await adminHandler({ method: 'POST', query: { route: ['nope'] } }, unknown.res)
    expect(unknown.captured.status).toBe(404)
    expect(unknown.captured.body).toEqual({
      error: { code: 'NOT_FOUND', message: expect.any(String) },
    })
  })
})
