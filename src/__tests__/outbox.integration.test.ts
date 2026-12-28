import { describe, expect, it, vi } from 'vitest'

import { createMemoryDedupStore } from '../../api/_lib/delivery/dedupStore'
import { createMemoryDeliveryStore } from '../../api/_lib/delivery/memoryStore'
import { publishPending, type ConsumerRegistry } from '../../api/_lib/delivery/outboxRelay'

import { newJob, NOW } from './deliveryTestKit'

function jobEvent() {
  return 'rexiai:quiz:00000000-0000-4000-8000-00000000abcd'
}

describe('outbox integration — atomic write, relay publish and consumer dedup', () => {
  it('writes the business fact and outbox jobs in the same atomic transaction', async () => {
    const store = createMemoryDeliveryStore()
    const eventId = jobEvent()
    const result = await store.insertInboxWithJobs(
      { eventId, kind: 'quiz', brand: 'rexiai', payload: { nombre: 'Ana' } },
      [newJob(eventId, 'email.visitor'), newJob(eventId, 'crm.contact')]
    )
    expect(result).toEqual({ inserted: true, event_id: eventId })
    const found = await store.getEventWithJobs(eventId)
    expect(found?.jobs).toHaveLength(2)

    const failing = createMemoryDeliveryStore({
      onAfterInboxInsert: () => {
        throw new Error('rollback')
      },
    })
    await expect(
      failing.insertInboxWithJobs({ eventId, kind: 'quiz', brand: 'rexiai', payload: {} }, [
        newJob(eventId, 'email.visitor'),
      ])
    ).rejects.toThrow('rollback')
    expect(await failing.getEventWithJobs(eventId)).toBeNull()
  })

  it('relay publishes unpublished outbox events and marks them after success', async () => {
    const store = createMemoryDeliveryStore()
    const eventId = jobEvent()
    await store.insertInboxWithJobs({ eventId, kind: 'quiz', brand: 'rexiai', payload: {} }, [
      newJob(eventId, 'email.operator'),
    ])
    const deliver = vi.fn(async () => ({ ok: true as const }))
    const consumers: ConsumerRegistry = { 'email.operator': deliver }

    const first = await publishPending({ store, consumers, now: NOW, workerId: 'w1' })
    expect(first).toMatchObject({ claimed: 1, sent: 1 })
    expect(deliver).toHaveBeenCalledTimes(1)

    const second = await publishPending({ store, consumers, now: NOW, workerId: 'w1' })
    expect(second).toMatchObject({ claimed: 0, sent: 0 })
    expect(deliver).toHaveBeenCalledTimes(1)
  })

  it('consumers deduplicate duplicate deliveries before processing', async () => {
    const dedupStore = createMemoryDedupStore()
    await dedupStore.markProcessed('meta', 'meta:Lead:E1')
    expect(await dedupStore.alreadyProcessed('meta', 'meta:Lead:E1')).toBe(true)
    expect(await dedupStore.alreadyProcessed('meta', 'meta:Lead:E2')).toBe(false)
  })
})
