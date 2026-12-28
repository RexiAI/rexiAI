import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { createDeliveryStoreFromEnv } from '../../api/_lib/delivery/env'
import { createMemoryDeliveryStore } from '../../api/_lib/delivery/memoryStore'
import type { DeliverySqlClient } from '../../api/_lib/delivery/postgresClient'
import { CLAIM_BATCH_SQL, MARK_FAILED_SQL } from '../../api/_lib/delivery/postgresSql'
import { createSqlDeliveryStore } from '../../api/_lib/delivery/postgresStore'

import { newJob, NOW } from './deliveryTestKit'

const MIGRATION = readFileSync(
  resolve(process.cwd(), 'db/migrations/002-delivery-ledger.sql'),
  'utf8'
)

function tableBlock(name: string): string {
  const start = MIGRATION.indexOf(`CREATE TABLE IF NOT EXISTS ${name}`)
  const end = MIGRATION.indexOf(');', start)
  return start === -1 ? '' : MIGRATION.slice(start, end + 2)
}

describe('AC-034 Task 1 — delivery ledger schema and persistence abstraction', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('AC-034-01: inbox_events records facts with unique event ids and calcom constraints', () => {
    const inbox = tableBlock('inbox_events')
    expect(inbox).toContain('event_id text PRIMARY KEY')
    expect(inbox).toContain('payload jsonb NOT NULL')
    expect(inbox).toContain("CHECK (kind IN ('quiz', 'noencaja', 'calcom', 'reconciliation'))")
    for (const col of ['trigger_event', 'booking_uid', 'start_time', 'source_created_at']) {
      expect(inbox).toContain(col)
    }
    expect(MIGRATION).toMatch(/kind <> 'calcom'[\s\S]*trigger_event IS NOT NULL/)
    expect(inbox).toContain('received_at timestamptz NOT NULL DEFAULT now()')
  })

  it('AC-034-02: outbox_jobs matches the house schema, dedupe constraint and cleanup query', () => {
    const outbox = tableBlock('outbox_jobs')
    for (const col of [
      'event_id',
      'event_type',
      'payload',
      'aggregate_type',
      'aggregate_id',
      'created_at',
      'published_at',
    ]) {
      expect(outbox).toContain(col)
    }
    for (const topic of [
      'email.visitor',
      'email.operator',
      'crm.contact',
      'crm.opportunity',
      'meta.complete',
      'meta.lead',
      'meta.schedule',
      'crm.booking',
    ]) {
      expect(outbox).toContain(`'${topic}'`)
    }
    expect(outbox).toMatch(/status text NOT NULL DEFAULT 'pending'/)
    expect(outbox).toContain("CHECK (status IN ('pending', 'leased', 'sent', 'dead_letter'))")
    expect(outbox).toContain('attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0)')
    expect(outbox).toContain('UNIQUE (event_id, event_type)')
    expect(outbox).toContain('REFERENCES inbox_events (event_id)')
    expect(MIGRATION).toMatch(/CREATE INDEX[\s\S]*outbox_jobs[\s\S]*WHERE published_at IS NULL/)
    expect(MIGRATION).toMatch(
      /DELETE FROM outbox_jobs WHERE published_at < NOW\(\) - INTERVAL '7 days'/
    )
  })

  it('AC-034-03: booking_state and booking_transitions tables exist with constrained columns', () => {
    const state = tableBlock('booking_state')
    const transitions = tableBlock('booking_transitions')
    expect(state).toContain('booking_uid text PRIMARY KEY')
    expect(state).toContain("CHECK (status IN ('scheduled', 'rescheduled', 'cancelled'))")
    expect(state).toContain('latest_event_id text NOT NULL')
    for (const col of ['version', 'start_time', 'updated_at']) {
      expect(state).toContain(`${col} timestamptz NOT NULL`)
    }
    expect(transitions).toContain('booking_uid text NOT NULL')
    expect(transitions).toContain('event_id text NOT NULL')
    expect(transitions).toContain('trigger_event text NOT NULL')
    expect(transitions).toContain('start_time timestamptz NOT NULL')
    expect(transitions).toContain('source_created_at timestamptz NOT NULL')
    expect(transitions.replace(/\s+/g, ' ')).toContain(
      "CHECK (resolution IN ( 'applied', 'ignored_stale', 'ignored_after_cancel', 'conflict' ))"
    )
    expect(transitions).toContain('recorded_at timestamptz NOT NULL DEFAULT now()')
  })

  it('AC-034-04: processed_events dedup table has a composite primary key', () => {
    const processed = tableBlock('processed_events')
    expect(processed).toContain('consumer text NOT NULL')
    expect(processed).toContain('idempotency_key text NOT NULL')
    expect(processed).toContain('PRIMARY KEY (consumer, idempotency_key)')
    expect(processed).toContain('processed_at timestamptz NOT NULL DEFAULT now()')
  })

  it('AC-034-05: in-memory store implements the full contract without credentials or network', async () => {
    delete process.env.DATABASE_URL
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    const store = createMemoryDeliveryStore()
    const eventId = 'rexiai:quiz:00000000-0000-4000-8000-000000000001'

    const inserted = await store.insertInboxWithJobs(
      { eventId, kind: 'quiz', brand: 'rexiai', payload: { a: 1 } },
      [newJob(eventId, 'email.operator')]
    )
    expect(inserted).toEqual({ inserted: true, event_id: eventId })

    const claimed = await store.claimBatch({
      now: NOW,
      workerId: 'w1',
      limit: 20,
      leaseSeconds: 60,
      maxAttempts: 5,
    })
    expect(claimed.jobs).toHaveLength(1)
    const jobId = claimed.jobs[0].id

    const failed = await store.markFailed({
      jobId,
      now: NOW,
      errorCode: 'HTTP_500',
      availableAt: new Date(NOW.getTime() + 30_000),
    })
    expect(failed).toMatchObject({ status: 'pending', attempts: 1, lastError: 'HTTP_500' })

    await store.claimBatch({
      now: new Date(NOW.getTime() + 31_000),
      workerId: 'w1',
      limit: 20,
      leaseSeconds: 60,
      maxAttempts: 5,
    })
    await store.markSent(jobId, NOW)
    const sent = await store.getEventWithJobs(eventId)
    expect(sent?.event).toMatchObject({ eventId, kind: 'quiz', brand: 'rexiai' })
    expect(sent?.jobs[0]).toMatchObject({ status: 'sent', publishedAt: NOW.toISOString() })

    const deadEvent = 'rexiai:quiz:00000000-0000-4000-8000-000000000002'
    await store.insertInboxWithJobs(
      { eventId: deadEvent, kind: 'quiz', brand: 'rexiai', payload: {} },
      [newJob(deadEvent, 'email.visitor')]
    )
    const deadJobs = (await store.getEventWithJobs(deadEvent))?.jobs ?? []
    expect(await store.markDeadLetter(deadJobs[0].id, NOW, 'HTTP_400')).toBe(true)

    const booking = await store.applyBookingEvent({
      eventId: 'rexiai:calcom:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      kind: 'calcom',
      brand: 'rexiai',
      payload: {},
      triggerEvent: 'BOOKING_CREATED',
      bookingUid: 'book-1',
      startTime: '2030-02-01T10:00:00.000Z',
      sourceCreatedAt: '2029-12-01T10:00:00.000Z',
      attendeeEmail: 'ana@acme.es',
      attendeePhone: '',
      now: NOW,
    })
    expect(booking).toMatchObject({ duplicate: false, applied: true, resolution: 'applied' })

    const released = await store.releaseExpiredLeases(NOW, {
      maxAttempts: 5,
      backoffMs: () => 30_000,
    })
    expect(released).toEqual({ released: 0 })
    expect(await store.cleanupPublished(new Date(NOW.getTime() + 8 * 24 * 3600 * 1000))).toBe(1)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('AC-034-06: store factory prefers isolated delivery DB, falls back explicitly and parameterizes queries', async () => {
    delete process.env.DELIVERY_DATABASE_URL
    delete process.env.DATABASE_URL
    expect(createDeliveryStoreFromEnv()).toBeNull()
    process.env.DATABASE_URL = '   '
    expect(createDeliveryStoreFromEnv()).toBeNull()

    process.env.DATABASE_URL = 'postgres://user:pass@localhost:5432/rexiai'
    expect(createDeliveryStoreFromEnv()).not.toBeNull()
    process.env.DELIVERY_DATABASE_URL = 'postgres://delivery:only@localhost:5432/delivery'
    expect(createDeliveryStoreFromEnv()).not.toBeNull()
    delete process.env.DELIVERY_DATABASE_URL

    const eventId = 'rexiai:quiz:00000000-0000-4000-8000-000000000003'
    const calls: Array<{ text: string; params?: unknown[] }> = []
    const fakeClient: DeliverySqlClient = {
      async query(text, params) {
        calls.push({ text, params })
        return [{ event_id: eventId }]
      },
    }
    const store = createSqlDeliveryStore(fakeClient)
    await store.insertInboxWithJobs(
      { eventId, kind: 'quiz', brand: 'rexiai', payload: { email: 'ana@acme.es' } },
      [newJob(eventId, 'email.operator')]
    )
    await store.markFailed({
      jobId: 'job-1',
      now: NOW,
      errorCode: 'HTTP_500',
      availableAt: NOW,
    })

    const insertCall = calls[0]
    expect(insertCall.text).toContain('$1')
    expect(insertCall.text).not.toContain(eventId)
    expect(insertCall.params?.[0]).toBe(eventId)
    expect(insertCall.params?.[3]).toBe(JSON.stringify({ email: 'ana@acme.es' }))
    expect(calls[1].text).toBe(MARK_FAILED_SQL)
    expect(calls[1].params).toEqual(['job-1', 'HTTP_500', NOW.toISOString()])
    expect(CLAIM_BATCH_SQL).toContain('FOR UPDATE SKIP LOCKED')
  })
})
