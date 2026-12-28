import { describe, expect, it, vi } from 'vitest'

import {
  buildQuizJobs,
  canonicalQuizEventId,
  ingestQuizSubmission,
} from '../../api/_lib/delivery/ingestQuiz'
import { createMemoryDeliveryStore } from '../../api/_lib/delivery/memoryStore'
import type { DeliveryStore } from '../../api/_lib/delivery/store'

import { EVENT_ID, quizLead, UUID_KEY } from './deliveryTestKit'

function topics(jobs: Array<{ eventType: string }>): string[] {
  return jobs.map((job) => job.eventType).sort()
}

function ingest(store: DeliveryStore, overrides: Record<string, unknown> = {}) {
  return ingestQuizSubmission({
    store,
    idempotencyKey: UUID_KEY,
    lead: quizLead(overrides),
  })
}

describe('AC-034 Task 2 — canonical quiz event id and atomic ingestion', () => {
  it('AC-034-07: canonical event id formats the UUID and rejects invalid values', () => {
    expect(canonicalQuizEventId('rexiai', UUID_KEY)).toBe(EVENT_ID)
    expect(() => canonicalQuizEventId('rexiai', 'abc')).toThrow()
    expect(() => canonicalQuizEventId('rexiai', '')).toThrow()
    expect(() => canonicalQuizEventId('rexiai', ` ${UUID_KEY} `)).toThrow()
  })

  it('AC-034-08: qualified submission enqueues every applicable job', () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    const jobs = buildQuizJobs(quizLead({ encaja: true }), EVENT_ID)

    expect(topics(jobs)).toEqual([
      'crm.contact',
      'crm.opportunity',
      'email.operator',
      'email.visitor',
      'meta.complete',
      'meta.lead',
    ])
    for (const job of jobs) {
      expect(job.payload.event_id).toBe(EVENT_ID)
      expect(job.payload.lead).toMatchObject({ nombre: 'Ana', email: 'ana@acme.es' })
      expect(job.aggregateType).toBe('quiz_submission')
      expect(job.aggregateId).toBe(EVENT_ID)
    }
    expect(fetchSpy).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })

  it('AC-034-09: non-qualified submission skips opportunity and lead jobs', () => {
    const jobs = buildQuizJobs(quizLead({ encaja: false }), EVENT_ID)
    expect(topics(jobs)).toEqual([
      'crm.contact',
      'email.operator',
      'email.visitor',
      'meta.complete',
    ])
  })

  it('AC-034-10: a failing job insert rolls the inbox row back atomically', async () => {
    const store = createMemoryDeliveryStore({
      onAfterInboxInsert: () => {
        throw new Error('transaction failed')
      },
    })

    await expect(ingest(store)).rejects.toThrow('transaction failed')
    await expect(store.getEventWithJobs(EVENT_ID)).resolves.toBeNull()
    const claimed = await store.claimBatch({
      now: new Date('2030-01-01T00:00:00Z'),
      workerId: 'w1',
      limit: 20,
      leaseSeconds: 60,
      maxAttempts: 5,
    })
    expect(claimed.jobs).toEqual([])
  })

  it('AC-034-11: replay with the same key creates nothing new and keeps the original fact', async () => {
    const store = createMemoryDeliveryStore()
    const first = await ingest(store)
    expect(first).toEqual({ event_id: EVENT_ID, inserted: true })

    const replay = await ingest(store, { email: 'other@acme.es', score: 10, encaja: false })
    expect(replay).toEqual({ event_id: EVENT_ID, inserted: false })

    const found = await store.getEventWithJobs(EVENT_ID)
    expect(found?.event.payload.email).toBe('ana@acme.es')
    expect(found?.jobs).toHaveLength(6)
    expect(topics(found?.jobs ?? [])).toEqual(topics(buildQuizJobs(quizLead(), EVENT_ID)))
  })

  it('AC-034-12: 100 concurrent retries converge to one inbox row and one job per topic', async () => {
    const store = createMemoryDeliveryStore()
    const results = await Promise.all(Array.from({ length: 100 }, () => ingest(store)))
    expect(new Set(results.map((result) => result.event_id))).toEqual(new Set([EVENT_ID]))
    const found = await store.getEventWithJobs(EVENT_ID)
    expect(found?.jobs).toHaveLength(6)
    expect(new Set(found?.jobs.map((job) => job.eventType)).size).toBe(6)
  })
})
