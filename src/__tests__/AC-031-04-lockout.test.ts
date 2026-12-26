import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { LOCKOUT_POLICY, MemoryAttemptStore } from '../../api/_lib/admin/attemptStore'
import { handleLogin } from '../../api/_lib/admin/login'
import { _resetRateLimit } from '../domain/rateLimit'

import {
  createMockRes,
  loginRequest,
  setAdminEnv,
  TEST_PASSWORD,
  TEST_ORIGIN,
} from './adminApiHarness'

const originalEnv = { ...process.env }
const IP_KEY = (ip: string) => `${LOCKOUT_POLICY.ipKeyPrefix}${ip}`

function headersFor(ip: string): Record<string, string> {
  return { ...TEST_ORIGIN, 'x-forwarded-for': ip }
}

async function attempt(
  store: MemoryAttemptStore,
  ip: string,
  password: string
): Promise<ReturnType<typeof createMockRes>['captured']> {
  const { res, captured } = createMockRes()
  await handleLogin(loginRequest({ username: 'admin', password }, headersFor(ip)), res, { store })
  return captured
}

/** Seed `count` prior failures for an IP without paying the scrypt cost each time. */
async function seedIpFailures(store: MemoryAttemptStore, ip: string, count: number): Promise<void> {
  for (let i = 0; i < count; i += 1) {
    await store.recordFailure(IP_KEY(ip))
    await store.recordFailure(LOCKOUT_POLICY.globalKey)
  }
}

describe('AC-031 Task 4 — durable brute-force lockout', () => {
  beforeEach(() => {
    setAdminEnv()
    _resetRateLimit()
  })

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  it('AC-031-19: fifth failure locks the IP and the next correct login gets 429', async () => {
    const store = new MemoryAttemptStore()
    await seedIpFailures(store, '203.0.113.1', 4)
    const fifth = await attempt(store, '203.0.113.1', 'wrong')
    expect(fifth.status).toBe(401)

    const blocked = await attempt(store, '203.0.113.1', TEST_PASSWORD)
    expect(blocked.status).toBe(429)
    expect(blocked.body).toEqual({
      error: { code: 'TOO_MANY_ATTEMPTS', message: expect.any(String) },
    })
    expect(blocked.headers['retry-after']).toBeTruthy()
    expect(blocked.headers['set-cookie']).toBeUndefined()
  })

  it('AC-031-20: four failures still allow login and reset the IP counter', async () => {
    const store = new MemoryAttemptStore()
    await seedIpFailures(store, '203.0.113.2', 4)
    const ok = await attempt(store, '203.0.113.2', TEST_PASSWORD)
    expect(ok.status).toBe(204)
    expect(await store.failures(IP_KEY('203.0.113.2'))).toBe(0)
  })

  it('AC-031-21: a lock whose key TTL elapsed allows login again', async () => {
    let clock = 1_000_000
    const store = new MemoryAttemptStore(() => clock)
    await seedIpFailures(store, '203.0.113.3', 5)
    expect((await attempt(store, '203.0.113.3', TEST_PASSWORD)).status).toBe(429)

    clock += LOCKOUT_POLICY.windowMs
    const ok = await attempt(store, '203.0.113.3', TEST_PASSWORD)
    expect(ok.status).toBe(204)
  })

  it('AC-031-22: twenty failures across IPs lock every IP globally', async () => {
    const store = new MemoryAttemptStore()
    for (let i = 0; i < 20; i += 1) {
      await store.recordFailure(IP_KEY(`198.51.100.${i}`))
      await store.recordFailure(LOCKOUT_POLICY.globalKey)
    }
    expect(await store.failures(LOCKOUT_POLICY.globalKey)).toBe(20)
    const blocked = await attempt(store, '203.0.113.99', TEST_PASSWORD)
    expect(blocked.status).toBe(429)
    expect(blocked.body).toEqual({
      error: { code: 'TOO_MANY_ATTEMPTS', message: expect.any(String) },
    })
  })

  it('AC-031-23: unconfigured Upstash store fails closed with 503', async () => {
    setAdminEnv({ UPSTASH_REDIS_REST_URL: undefined })
    const { res, captured } = createMockRes()
    await handleLogin(loginRequest({ username: 'admin', password: TEST_PASSWORD }), res)
    expect(captured.status).toBe(503)
    expect(captured.body).toEqual({
      error: { code: 'ADMIN_NOT_CONFIGURED', message: expect.any(String) },
    })
  })

  it('records both the per-IP and global key on a failed login', async () => {
    const store = new MemoryAttemptStore()
    await attempt(store, '203.0.113.7', 'wrong')
    expect(await store.failures(IP_KEY('203.0.113.7'))).toBe(1)
    expect(await store.failures(LOCKOUT_POLICY.globalKey)).toBe(1)
  })

  it('unreachable store fails closed with 503 and never skips the check', async () => {
    const broken = {
      recordFailure: async () => {
        throw new Error('redis down')
      },
      failures: async () => {
        throw new Error('redis down')
      },
      reset: async () => {
        throw new Error('redis down')
      },
    }
    const { res, captured } = createMockRes()
    await handleLogin(loginRequest({ username: 'admin', password: TEST_PASSWORD }), res, {
      store: broken,
    })
    expect(captured.status).toBe(503)
    expect(captured.body).toEqual({
      error: { code: 'ADMIN_NOT_CONFIGURED', message: expect.any(String) },
    })
  })
})
