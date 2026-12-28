import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'

import { buildQuizJobs, canonicalQuizEventId } from '../../api/_lib/delivery/ingestQuiz'
import { createMemoryDeliveryStore } from '../../api/_lib/delivery/memoryStore'
import { backoffDelaySeconds } from '../../api/_lib/delivery/outboxRelay'
import { safeErrorCode } from '../../api/_lib/delivery/submissionStatus'
import type { CalTrigger } from '../../api/_lib/delivery/types'

import { bookingEvent, quizLead } from './deliveryTestKit'

const TRIGGERS: CalTrigger[] = ['BOOKING_CREATED', 'BOOKING_RESCHEDULED', 'BOOKING_CANCELLED']
const TIMES = [
  '2029-12-01T10:00:00.000Z',
  '2029-12-02T10:00:00.000Z',
  '2029-12-03T10:00:00.000Z',
  '2029-12-04T10:00:00.000Z',
]
const STARTS = ['2030-01-15T10:00:00.000Z', '2030-01-16T10:00:00.000Z', '2030-01-17T10:00:00.000Z']

const eventArb = fc.record({
  triggerEvent: fc.constantFrom(...TRIGGERS),
  createdAt: fc.constantFrom(...TIMES),
  startTime: fc.constantFrom(...STARTS),
})

function isAppliedCancellation(result: { applied: boolean }, triggerEvent: CalTrigger): boolean {
  return result.applied && triggerEvent === 'BOOKING_CANCELLED'
}

async function applySequence(
  events: Array<{
    triggerEvent: CalTrigger
    createdAt: string
    startTime: string
  }>
) {
  const store = createMemoryDeliveryStore()
  let sawCancellation = false
  for (let index = 0; index < events.length; index += 1) {
    const item = events[index]
    const result = await store.applyBookingEvent(
      bookingEvent({
        eventId: `rexiai:calcom:prop-${index}`,
        triggerEvent: item.triggerEvent,
        createdAt: item.createdAt,
        startTime: item.startTime,
      })
    )
    sawCancellation = sawCancellation || isAppliedCancellation(result, item.triggerEvent)
    const state = await store.getBookingState('B1')
    expect(['scheduled', 'rescheduled', 'cancelled']).toContain(state?.status)
    if (sawCancellation) expect(state?.status).toBe('cancelled')
  }
  return { store, count: events.length }
}

describe('PROP 034 delivery invariants', () => {
  it('canonical quiz event ids round-trip valid UUIDs and reject everything else', () => {
    fc.assert(
      fc.property(fc.uuid(), (uuid) => {
        expect(canonicalQuizEventId('rexiai', uuid)).toBe(`rexiai:quiz:${uuid}`)
      }),
      { numRuns: 40 }
    )
    fc.assert(
      fc.property(fc.string({ maxLength: 40 }), (value) => {
        const looksLikeUuid =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
        if (looksLikeUuid) return
        expect(() => canonicalQuizEventId('rexiai', value)).toThrow()
      }),
      { numRuns: 60 }
    )
  })

  it('buildQuizJobs always yields unique topics with the qualified subset invariant', () => {
    fc.assert(
      fc.property(fc.boolean(), (encaja) => {
        const jobs = buildQuizJobs(quizLead({ encaja }), 'rexiai:quiz:E')
        const topics = jobs.map((job) => job.eventType)
        expect(new Set(topics).size).toBe(topics.length)
        expect(topics).toEqual(
          expect.arrayContaining([
            'email.visitor',
            'email.operator',
            'crm.contact',
            'meta.complete',
          ])
        )
        expect(topics.includes('crm.opportunity')).toBe(encaja)
        expect(topics.includes('meta.lead')).toBe(encaja)
        expect(topics.length).toBe(encaja ? 6 : 4)
        for (const job of jobs) {
          expect(job.aggregateType).toBe('quiz_submission')
          expect(job.aggregateId).toBe('rexiai:quiz:E')
          expect(job.payload.event_id).toBe('rexiai:quiz:E')
          expect(job.payload.lead).toBeDefined()
        }
      }),
      { numRuns: 30 }
    )
  })

  it('backoff delay is bounded, exact without jitter and monotonic in attempts', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 10 }), fc.double({ min: 0, max: 0.9999 }), (n, r) => {
        const base = Math.min(3600, 30 * 2 ** (n - 1))
        const delay = backoffDelaySeconds(n, () => r)
        expect(delay).toBeGreaterThanOrEqual(base)
        expect(delay).toBeLessThanOrEqual(base + Math.min(base, 300))
        expect(backoffDelaySeconds(n, () => 0)).toBe(base)
        expect(backoffDelaySeconds(n + 1, () => 0)).toBeGreaterThanOrEqual(base)
      }),
      { numRuns: 60 }
    )
  })

  it('booking state machine stays in valid states and cancellation is terminal', () => {
    fc.assert(
      fc.property(fc.array(eventArb, { minLength: 1, maxLength: 6 }), async (events) => {
        const run = await applySequence(events)
        const transitions = await run.store.listBookingTransitions('B1')
        expect(transitions).toHaveLength(run.count)
      }),
      { numRuns: 25 }
    )
  })

  it('safeErrorCode never leaks arbitrary provider text', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 80 }), (raw) => {
        const code = safeErrorCode(raw)
        if (raw === '') {
          expect(code).toBeNull()
          return
        }
        expect(code).not.toBeNull()
        expect(code).toMatch(/^(HTTP_\d{3}|[A-Z_]+)$/)
        if (raw.includes('@') || raw.includes('<')) {
          expect(code).toBe('ERROR')
        }
      }),
      { numRuns: 60 }
    )
  })
})
