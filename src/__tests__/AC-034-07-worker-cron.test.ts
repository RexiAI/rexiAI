import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { createMemoryDeliveryStore } from '../../api/_lib/delivery/memoryStore'
import type { ConsumerRegistry } from '../../api/_lib/delivery/outboxRelay'
import { handleOutboxCron } from '../../api/cron/outbox'

import { createMockRes, NOW, seedJob } from './deliveryTestKit'

const SECRET = 'cron-test-secret'

function getRequest(authorization?: string) {
  const headers: Record<string, string> = {}
  if (authorization !== undefined) headers['Authorization'] = authorization
  return { method: 'GET', headers }
}

function setup() {
  const store = createMemoryDeliveryStore()
  const consumers: ConsumerRegistry = {
    'email.operator': async () => ({ ok: true }),
  }
  return { store, consumers }
}

describe('AC-034 Task 7 — cron endpoint for the outbox worker', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('AC-034-37: valid authenticated GET runs one batch and returns counts without PII', async () => {
    process.env.CRON_SECRET = SECRET
    const { store, consumers } = setup()
    const seeded = await seedJob(store, {
      topic: 'email.operator',
      payload: { lead: { email: 'ana@acme.es' } },
    })
    const { res, captured } = createMockRes()

    await handleOutboxCron(getRequest(`Bearer ${SECRET}`), res, {
      store,
      consumers,
      now: NOW,
    })

    expect(captured.status).toBe(200)
    expect(captured.body).toEqual({ claimed: 1, sent: 1, retried: 0, dead_lettered: 0 })
    expect(JSON.stringify(captured.body)).not.toContain('ana@acme.es')
    const job = (await store.getEventWithJobs(seeded.eventId))?.jobs[0]
    expect(job?.status).toBe('sent')
  })

  it('AC-034-38: missing or blank CRON_SECRET fails closed', async () => {
    delete process.env.CRON_SECRET
    const { store, consumers } = setup()
    const seeded = await seedJob(store)
    const missing = createMockRes()
    await handleOutboxCron(getRequest(`Bearer ${SECRET}`), missing.res, {
      store,
      consumers,
      now: NOW,
    })
    expect(missing.captured.status).toBe(503)
    expect(missing.captured.body).toMatchObject({ error: { code: 'CRON_NOT_CONFIGURED' } })

    process.env.CRON_SECRET = '   '
    const blank = createMockRes()
    await handleOutboxCron(getRequest(`Bearer ${SECRET}`), blank.res, {
      store,
      consumers,
      now: NOW,
    })
    expect(blank.captured.status).toBe(503)
    const job = (await store.getEventWithJobs(seeded.eventId))?.jobs[0]
    expect(job?.status).toBe('pending')
  })

  it('AC-034-39: missing or wrong Authorization fails closed with constant-time compare', async () => {
    process.env.CRON_SECRET = SECRET
    const { store, consumers } = setup()
    const seeded = await seedJob(store)

    for (const auth of [undefined, 'Bearer wrong-secret', SECRET]) {
      const out = createMockRes()
      await handleOutboxCron(getRequest(auth), out.res, { store, consumers, now: NOW })
      expect(out.captured.status).toBe(401)
      expect(out.captured.body).toMatchObject({ error: { code: 'UNAUTHORIZED' } })
    }
    const job = (await store.getEventWithJobs(seeded.eventId))?.jobs[0]
    expect(job?.status).toBe('pending')

    const guardSource = readFileSync(
      resolve(process.cwd(), 'api/_lib/delivery/cronGuard.ts'),
      'utf8'
    )
    expect(guardSource).toContain('safeEqualStrings(')
    expect(guardSource).not.toMatch(/provided\s*===/)
  })

  it('AC-034-40: non-GET requests are rejected without claiming jobs', async () => {
    process.env.CRON_SECRET = SECRET
    const { store, consumers } = setup()
    const seeded = await seedJob(store)
    for (const method of ['POST', 'DELETE']) {
      const out = createMockRes()
      await handleOutboxCron({ method, headers: { Authorization: `Bearer ${SECRET}` } }, out.res, {
        store,
        consumers,
        now: NOW,
      })
      expect(out.captured.status).toBe(405)
      expect(out.captured.body).toMatchObject({ error: { code: 'METHOD_NOT_ALLOWED' } })
    }
    const job = (await store.getEventWithJobs(seeded.eventId))?.jobs[0]
    expect(job?.status).toBe('pending')
  })

  it('AC-034-41: Hobby-deployable config delegates schedule to cron-job.org and a missing store fails closed', async () => {
    const vercel = JSON.parse(readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8')) as {
      crons?: Array<{ path: string; schedule: string }>
    }
    expect(vercel.crons ?? []).toEqual([])
    const readme = readFileSync(resolve(process.cwd(), 'README.md'), 'utf8')
    expect(readme).toContain('cron-job.org')
    expect(readme).toContain('/api/cron/outbox')

    process.env.CRON_SECRET = SECRET
    delete process.env.DATABASE_URL
    const store = createMemoryDeliveryStore()
    const seeded = await seedJob(store)
    const out = createMockRes()
    await handleOutboxCron(getRequest(`Bearer ${SECRET}`), out.res, {
      store: null,
      now: NOW,
    })
    expect(out.captured.status).toBe(503)
    expect(out.captured.body).toMatchObject({
      error: { code: 'DELIVERY_STORE_NOT_CONFIGURED' },
    })
    expect((await store.getEventWithJobs(seeded.eventId))?.jobs[0].status).toBe('pending')
  })
})
