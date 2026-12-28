import { describe, expect, it, vi } from 'vitest'

import { createMemoryDeliveryStore } from '../../api/_lib/delivery/memoryStore'
import {
  backoffDelaySeconds,
  BATCH_SIZE,
  BACKOFF_BASE_SECONDS,
  BACKOFF_CAP_SECONDS,
  BACKOFF_FACTOR,
  LEASE_SECONDS,
  MAX_ATTEMPTS,
  runBatch,
  type ConsumerRegistry,
} from '../../api/_lib/delivery/outboxRelay'
import type { DeliverySqlClient } from '../../api/_lib/delivery/postgresClient'
import { CLAIM_BATCH_SQL } from '../../api/_lib/delivery/postgresSql'
import { createSqlDeliveryStore } from '../../api/_lib/delivery/postgresStore'

import { newJob, NOW, seedJob } from './deliveryTestKit'

function claimAt(store: ReturnType<typeof createMemoryDeliveryStore>, now: Date, limit = 20) {
  return store.claimBatch({ now, workerId: 'w1', limit, leaseSeconds: 60, maxAttempts: 5 })
}

function secondsAfter(seconds: number): Date {
  return new Date(NOW.getTime() + seconds * 1000)
}

const EIGHT_DAYS_MS = 8 * 86_400_000
const SIX_DAYS_MS = 6 * 86_400_000

async function seedAgedJob(
  store: ReturnType<typeof createMemoryDeliveryStore>,
  key: string
): Promise<{ eventId: string; jobId: string }> {
  const seeded = await seedJob(store)
  if (key === 'pending') return seeded
  if (key === 'dead') {
    await store.markDeadLetter(seeded.jobId, new Date(NOW.getTime() - EIGHT_DAYS_MS), 'HTTP_400')
    return seeded
  }
  const publishedAt =
    key === 'oldSent'
      ? new Date(NOW.getTime() - EIGHT_DAYS_MS)
      : new Date(NOW.getTime() - SIX_DAYS_MS)
  await store.markSent(seeded.jobId, publishedAt)
  return seeded
}

describe('AC-034 Task 6 — outbox worker: claim, lease, backoff, dead letter, alert', () => {
  it('AC-034-28: claim takes due pending jobs and marks them leased', async () => {
    const store = createMemoryDeliveryStore()
    const { jobId } = await seedJob(store)

    const claimed = await claimAt(store, NOW)

    expect(claimed.jobs).toHaveLength(1)
    const job = claimed.jobs[0]
    expect(job.id).toBe(jobId)
    expect(job.status).toBe('leased')
    expect(job.leaseOwner).toBe('w1')
    expect(job.leasedUntil).toBe(new Date(NOW.getTime() + 60_000).toISOString())
    expect(job.attempts).toBe(0)
    expect(LEASE_SECONDS).toBe(60)
    expect(MAX_ATTEMPTS).toBe(5)
    expect(BATCH_SIZE).toBe(20)
    expect(BACKOFF_BASE_SECONDS).toBe(30)
    expect(BACKOFF_FACTOR).toBe(2)
    expect(BACKOFF_CAP_SECONDS).toBe(3600)
  })

  it('AC-034-29: claim skips live leases and the Postgres claim uses SKIP LOCKED in a transaction', async () => {
    const store = createMemoryDeliveryStore()
    const first = await seedJob(store, { topic: 'email.operator' })
    const second = await seedJob(store, { topic: 'email.visitor' })

    await claimAt(store, secondsAfter(-120))
    const live = await claimAt(store, secondsAfter(-30), 1)
    expect(live.jobs).toHaveLength(1)
    const liveId = live.jobs[0].id

    const claimed = await claimAt(store, NOW)
    expect(claimed.jobs).toHaveLength(1)
    expect(claimed.jobs[0].id).not.toBe(liveId)
    const expiredId = claimed.jobs[0].id
    expect([first.jobId, second.jobId]).toContain(expiredId)

    const again = await claimAt(store, NOW)
    expect(again.jobs.map((job) => job.id)).not.toContain(liveId)

    expect(CLAIM_BATCH_SQL).toContain('FOR UPDATE SKIP LOCKED')
    const transaction = vi.fn(async (queries: Array<{ text: string; params?: unknown[] }>) => {
      expect(queries[0].text).toContain('FOR UPDATE SKIP LOCKED')
      return [[]]
    })
    const client: DeliverySqlClient = {
      async query() {
        return []
      },
      transaction,
    }
    await createSqlDeliveryStore(client).claimBatch({
      now: NOW,
      workerId: 'w1',
      limit: 20,
      leaseSeconds: 60,
      maxAttempts: 5,
    })
    expect(transaction).toHaveBeenCalledTimes(1)
  })

  it('AC-034-30: successful delivery marks the job sent and it is never claimed again', async () => {
    const store = createMemoryDeliveryStore()
    const { eventId, jobId } = await seedJob(store, { topic: 'email.visitor' })
    const consumers: ConsumerRegistry = {
      'email.visitor': async () => ({ ok: true }),
    }

    const summary = await runBatch({ store, consumers, now: NOW, workerId: 'w1' })

    expect(summary).toMatchObject({ claimed: 1, sent: 1, retried: 0, dead_lettered: 0 })
    const job = (await store.getEventWithJobs(eventId))?.jobs[0]
    expect(job).toMatchObject({ id: jobId, status: 'sent', publishedAt: NOW.toISOString() })
    expect(job?.sentAt).toBe(NOW.toISOString())
    expect((await claimAt(store, secondsAfter(5))).jobs).toEqual([])
  })

  it('AC-034-31: transient failure retries with exponential backoff and bounded jitter', async () => {
    const store = createMemoryDeliveryStore()
    const { eventId } = await seedJob(store, { topic: 'email.visitor' })
    const consumers: ConsumerRegistry = {
      'email.visitor': async () => ({ ok: false, classification: 'transient', code: 'HTTP_500' }),
    }

    await runBatch({ store, consumers, now: NOW, workerId: 'w1', random: () => 0 })
    let job = (await store.getEventWithJobs(eventId))?.jobs[0]
    expect(job).toMatchObject({
      attempts: 1,
      status: 'pending',
      lastError: 'HTTP_500',
      availableAt: secondsAfter(30).toISOString(),
    })

    await runBatch({ store, consumers, now: secondsAfter(30), workerId: 'w1', random: () => 0 })
    job = (await store.getEventWithJobs(eventId))?.jobs[0]
    expect(job?.attempts).toBe(2)
    expect(job?.availableAt).toBe(secondsAfter(90).toISOString())

    expect(backoffDelaySeconds(1, () => 0)).toBe(30)
    expect(backoffDelaySeconds(2, () => 0)).toBe(60)
    expect(backoffDelaySeconds(4, () => 0)).toBe(240)
    const jittered = backoffDelaySeconds(1, () => 0.5)
    expect(jittered).toBeGreaterThanOrEqual(30)
    expect(jittered).toBeLessThanOrEqual(60)
    const capped = backoffDelaySeconds(10, () => 0.999)
    expect(capped).toBeGreaterThanOrEqual(3600)
    expect(capped).toBeLessThanOrEqual(3600 + 300)
  })

  it('AC-034-32: permanent failure moves the job to dead letter immediately with one alert', async () => {
    const store = createMemoryDeliveryStore()
    const { eventId } = await seedJob(store, { topic: 'crm.contact' })
    const alert = vi.fn()
    const consumers: ConsumerRegistry = {
      'crm.contact': async () => ({ ok: false, classification: 'permanent', code: 'HTTP_400' }),
    }

    const summary = await runBatch({ store, consumers, now: NOW, workerId: 'w1', alert })

    expect(summary.dead_lettered).toBe(1)
    const job = (await store.getEventWithJobs(eventId))?.jobs[0]
    expect(job).toMatchObject({
      status: 'dead_letter',
      deadLetterAt: NOW.toISOString(),
      lastError: 'HTTP_400',
    })
    expect(alert).toHaveBeenCalledTimes(1)
    expect(alert).toHaveBeenCalledWith({
      eventId,
      eventType: 'crm.contact',
      attempts: 0,
      lastError: 'HTTP_400',
    })
    expect((await claimAt(store, secondsAfter(10_000))).jobs).toEqual([])
  })

  it('AC-034-33: reaching the attempt limit dead-letters the job with one alert', async () => {
    const store = createMemoryDeliveryStore()
    const { eventId, jobId } = await seedJob(store, { topic: 'email.operator' })
    for (let i = 0; i < 4; i += 1) {
      await store.markFailed({
        jobId,
        now: NOW,
        errorCode: 'HTTP_500',
        availableAt: secondsAfter(-1),
      })
    }
    const alert = vi.fn()
    const consumers: ConsumerRegistry = {
      'email.operator': async () => ({
        ok: false,
        classification: 'transient',
        code: 'HTTP_503',
      }),
    }

    const summary = await runBatch({ store, consumers, now: NOW, workerId: 'w1', alert })

    expect(summary.dead_lettered).toBe(1)
    const job = (await store.getEventWithJobs(eventId))?.jobs[0]
    expect(job).toMatchObject({
      status: 'dead_letter',
      deadLetterAt: NOW.toISOString(),
      lastError: 'HTTP_503',
    })
    expect(alert).toHaveBeenCalledTimes(1)
    expect((await claimAt(store, secondsAfter(5000))).jobs).toEqual([])
  })

  it('AC-034-34: an expired lease counts as a failed attempt and dead-letters at MAX_ATTEMPTS', async () => {
    const store = createMemoryDeliveryStore()
    const { jobId } = await seedJob(store, { topic: 'email.operator' })
    await claimAt(store, secondsAfter(-61))
    const reclaimed = await claimAt(store, NOW)
    expect(reclaimed.jobs[0].id).toBe(jobId)
    expect(reclaimed.jobs[0].attempts).toBe(1)

    const second = createMemoryDeliveryStore()
    const seeded = await seedJob(second, { topic: 'email.operator' })
    for (let i = 0; i < 4; i += 1) {
      await second.markFailed({
        jobId: seeded.jobId,
        now: NOW,
        errorCode: 'HTTP_500',
        availableAt: secondsAfter(-1000),
      })
    }
    await claimAt(second, secondsAfter(-61))
    const alert = vi.fn()
    const summary = await runBatch({
      store: second,
      consumers: {},
      now: NOW,
      workerId: 'w2',
      alert,
    })
    expect(summary.dead_lettered).toBe(1)
    const job = (await second.getEventWithJobs(seeded.eventId))?.jobs[0]
    expect(job?.status).toBe('dead_letter')
    expect(alert).toHaveBeenCalledTimes(1)
  })

  it('AC-034-35: channel jobs are independent under failure and retry', async () => {
    const store = createMemoryDeliveryStore()
    const eventId = 'rexiai:quiz:00000000-0000-4000-8000-000000000009'
    await store.insertInboxWithJobs({ eventId, kind: 'quiz', brand: 'rexiai', payload: {} }, [
      newJob(eventId, 'email.visitor'),
      newJob(eventId, 'crm.contact'),
    ])
    const email = vi.fn(async () => ({
      ok: false as const,
      classification: 'transient' as const,
      code: 'HTTP_500',
    }))
    const crm = vi.fn(async () => ({ ok: true as const }))
    const consumers: ConsumerRegistry = { 'email.visitor': email, 'crm.contact': crm }

    await runBatch({ store, consumers, now: NOW, workerId: 'w1', random: () => 0 })

    const jobs = (await store.getEventWithJobs(eventId))?.jobs ?? []
    expect(jobs.find((job) => job.eventType === 'crm.contact')?.status).toBe('sent')
    expect(jobs.find((job) => job.eventType === 'email.visitor')?.status).toBe('pending')
    expect(email).toHaveBeenCalledTimes(1)
    expect(crm).toHaveBeenCalledTimes(1)

    await runBatch({ store, consumers, now: secondsAfter(31), workerId: 'w1', random: () => 0 })
    expect(crm).toHaveBeenCalledTimes(1)
    expect(email).toHaveBeenCalledTimes(2)
  })

  it('AC-034-36: cleanupPublished removes only sent rows older than seven days', async () => {
    const store = createMemoryDeliveryStore()
    const eventIds: Record<string, string> = {}
    for (const key of ['oldSent', 'recentSent', 'pending', 'dead']) {
      const seeded = await seedAgedJob(store, key)
      eventIds[key] = seeded.eventId
    }

    const removed = await store.cleanupPublished(NOW)

    expect(removed).toBe(1)
    expect((await store.getEventWithJobs(eventIds.oldSent))?.jobs).toEqual([])
    expect((await store.getEventWithJobs(eventIds.recentSent))?.jobs).toHaveLength(1)
    expect((await store.getEventWithJobs(eventIds.pending))?.jobs).toHaveLength(1)
    expect((await store.getEventWithJobs(eventIds.dead))?.jobs).toHaveLength(1)
  })
})
