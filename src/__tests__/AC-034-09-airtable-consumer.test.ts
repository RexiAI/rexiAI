import { afterEach, describe, expect, it, vi } from 'vitest'

import { createAirtableConsumers } from '../../api/_lib/delivery/consumers/airtable'
import type { OutboxJobRow, OutboxTopic } from '../../api/_lib/delivery/types'

import { EVENT_ID, quizLead } from './deliveryTestKit'

const BASE = 'https://api.airtable.com/v0/appBase'

interface RecordedCall {
  url: string
  method: string
  headers: Record<string, string>
  body?: Record<string, unknown>
}

function makeJob(
  eventType: OutboxTopic,
  payload: Record<string, unknown>,
  eventId = EVENT_ID
): OutboxJobRow {
  return {
    id: 'job-1',
    eventId,
    eventType,
    payload: { event_id: eventId, ...payload },
    aggregateType: 'quiz_submission',
    aggregateId: eventId,
    createdAt: '2029-01-01T00:00:00.000Z',
    publishedAt: null,
    status: 'leased',
    attempts: 0,
    availableAt: '2029-01-01T00:00:00.000Z',
    leasedUntil: null,
    leaseOwner: 'w1',
    lastError: null,
    deadLetterAt: null,
    sentAt: null,
  }
}

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
    text: async () => JSON.stringify(body),
  }
}

function fakeAirtable(responses: Array<unknown>) {
  const queue = [...responses]
  const calls: RecordedCall[] = []
  const impl = vi.fn(
    async (
      url: string,
      init: { method: string; headers: Record<string, string>; body?: string }
    ) => {
      calls.push({
        url,
        method: init.method,
        headers: init.headers,
        body: init.body ? (JSON.parse(init.body) as Record<string, unknown>) : undefined,
      })
      const next = queue.shift()
      if (next instanceof Error) throw next
      return next ?? jsonResponse({ records: [] })
    }
  )
  return { fetchImpl: impl as unknown as typeof fetch, calls }
}

function configure() {
  process.env.AIRTABLE_API_KEY = 'pat_test_key'
  process.env.AIRTABLE_BASE_ID = 'appBase'
  delete process.env.AIRTABLE_CONTACTS_TABLE
  delete process.env.AIRTABLE_OPPORTUNITIES_TABLE
}

function formulaOf(url: string): string {
  return new URL(url).searchParams.get('filterByFormula') ?? ''
}

describe('AC-034 Task 9 — Airtable CRM consumers', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('AC-034-47: contact job creates a record with real columns and no invented fields', async () => {
    configure()
    const { fetchImpl, calls } = fakeAirtable([
      jsonResponse({ records: [] }),
      jsonResponse({ id: 'recNew', fields: {} }),
    ])
    const consumers = createAirtableConsumers({ fetchImpl })

    const qualified = await consumers['crm.contact']!(makeJob('crm.contact', { lead: quizLead() }))
    expect(qualified).toEqual({ ok: true })
    expect(formulaOf(calls[0].url)).toBe(`{Quiz Event ID}='${EVENT_ID}'`)
    expect(calls[1].method).toBe('POST')
    expect(calls[1].url).toBe(`${BASE}/Contacts`)
    expect(calls[1].body).toEqual({
      fields: {
        'First Name': 'Ana',
        Email: 'ana@acme.es',
        Phone: '+34 600 123 456',
        'Estimated Value': 28800,
        'Quiz Event ID': EVENT_ID,
      },
    })

    const second = fakeAirtable([jsonResponse({ records: [] }), jsonResponse({ id: 'rec2' })])
    const secondConsumers = createAirtableConsumers({ fetchImpl: second.fetchImpl })
    await secondConsumers['crm.contact']!(
      makeJob('crm.contact', { lead: quizLead({ encaja: false }) })
    )
    const fields = (second.calls[1].body as { fields: Record<string, unknown> }).fields
    expect(fields.Title).toBe('no_califica')
    const allowed = ['First Name', 'Email', 'Phone', 'Estimated Value', 'Quiz Event ID', 'Title']
    expect(Object.keys(fields).every((key) => allowed.includes(key))).toBe(true)
  })

  it('AC-034-48: contact job updates the existing record and never creates a second one', async () => {
    configure()
    const { fetchImpl, calls } = fakeAirtable([
      jsonResponse({ records: [{ id: 'recExist', fields: {} }] }),
      jsonResponse({ id: 'recExist', fields: {} }),
    ])
    const consumers = createAirtableConsumers({ fetchImpl })

    const outcome = await consumers['crm.contact']!(makeJob('crm.contact', { lead: quizLead() }))

    expect(outcome).toEqual({ ok: true })
    expect(calls.map((call) => call.method)).toEqual(['GET', 'PATCH'])
    expect(calls[1].url).toBe(`${BASE}/Contacts/recExist`)
  })

  it('AC-034-49: opportunity upserts by Source Event ID for qualified leads only', async () => {
    configure()
    const { fetchImpl, calls } = fakeAirtable([
      jsonResponse({ records: [{ id: 'recContact', fields: {} }] }),
      jsonResponse({ records: [] }),
      jsonResponse({ id: 'recOpp' }),
      jsonResponse({ records: [{ id: 'recContact', fields: {} }] }),
      jsonResponse({ records: [{ id: 'recExistingOpp', fields: {} }] }),
      jsonResponse({ id: 'recExistingOpp' }),
    ])
    const consumers = createAirtableConsumers({ fetchImpl })
    const job = makeJob('crm.opportunity', { lead: quizLead({ encaja: true }) })

    expect(await consumers['crm.opportunity']!(job)).toEqual({ ok: true })
    expect(formulaOf(calls[0].url)).toBe(`{Quiz Event ID}='${EVENT_ID}'`)
    expect(formulaOf(calls[1].url)).toBe(`{Source Event ID}='${EVENT_ID}'`)
    expect(calls[2].method).toBe('POST')
    expect(calls[2].url).toBe(`${BASE}/Opportunities`)
    expect(calls[2].body).toEqual({
      fields: {
        'Opportunity Name': 'Ana',
        Stage: 'Evaluation',
        Contacts: ['recContact'],
        'Opportunity Value': 28800,
        'Source Event ID': EVENT_ID,
      },
    })

    expect(await consumers['crm.opportunity']!(job)).toEqual({ ok: true })
    expect(calls[5].method).toBe('PATCH')
    expect(calls[5].url).toBe(`${BASE}/Opportunities/recExistingOpp`)
  })

  it('AC-034-50: booking job updates matching contact and fails permanently when missing', async () => {
    configure()
    const bookingPayload = {
      email: 'Ana@Acme.es',
      booking_uid: 'B1',
      status: 'rescheduled',
      trigger_event: 'BOOKING_RESCHEDULED',
      start_time: '2030-02-01T10:00:00.000Z',
    }
    const key = 'BOOKING_RESCHEDULED:B1:2030-02-01T10:00:00.000Z'
    const { fetchImpl, calls } = fakeAirtable([
      jsonResponse({ records: [{ id: 'recContact', fields: {} }] }),
      jsonResponse({ id: 'recContact', fields: {} }),
      jsonResponse({ records: [{ id: 'recContact', fields: {} }] }),
      jsonResponse({ id: 'recContact', fields: {} }),
    ])
    const consumers = createAirtableConsumers({ fetchImpl })

    expect(await consumers['crm.booking']!(makeJob('crm.booking', bookingPayload))).toEqual({
      ok: true,
    })
    expect(formulaOf(calls[0].url)).toBe("LOWER({Email})='ana@acme.es'")
    expect(calls[1].method).toBe('PATCH')
    expect(calls[1].body).toEqual({
      fields: {
        'Booking UID': 'B1',
        'Booking Status': 'scheduled',
        'Booking Start': '2030-02-01T10:00:00.000Z',
        'Booking Event Key': key,
      },
    })

    const cancelledPayload = { ...bookingPayload, status: 'cancelled' }
    expect(await consumers['crm.booking']!(makeJob('crm.booking', cancelledPayload))).toEqual({
      ok: true,
    })
    expect(calls[3].body).toEqual({
      fields: {
        'Booking UID': 'B1',
        'Booking Status': 'cancelled',
        'Booking Start': '2030-02-01T10:00:00.000Z',
        'Booking Event Key': key,
      },
    })

    const missing = fakeAirtable([jsonResponse({ records: [] })])
    const missingConsumers = createAirtableConsumers({ fetchImpl: missing.fetchImpl })
    const outcome = await missingConsumers['crm.booking']!(makeJob('crm.booking', bookingPayload))
    expect(outcome).toEqual({
      ok: false,
      classification: 'permanent',
      code: 'CRM_CONTACT_NOT_FOUND',
    })
    expect(missing.calls.map((call) => call.method)).toEqual(['GET'])
  })

  it('AC-034-51: Airtable errors and missing configuration are classified safely', async () => {
    configure()
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const lead = quizLead()
    const cases: Array<{ response: unknown; classification: string; code: string }> = [
      { response: jsonResponse({}, 429), classification: 'transient', code: 'HTTP_429' },
      { response: jsonResponse({}, 500), classification: 'transient', code: 'HTTP_500' },
      { response: new Error('timeout'), classification: 'transient', code: 'NETWORK' },
      { response: jsonResponse({}, 400), classification: 'permanent', code: 'HTTP_400' },
      { response: jsonResponse({}, 422), classification: 'permanent', code: 'HTTP_422' },
      { response: jsonResponse({}, 401), classification: 'transient', code: 'HTTP_401' },
      { response: jsonResponse({}, 403), classification: 'transient', code: 'HTTP_403' },
      { response: jsonResponse({}, 404), classification: 'transient', code: 'HTTP_404' },
    ]
    for (const testCase of cases) {
      const { fetchImpl } = fakeAirtable([testCase.response])
      const consumers = createAirtableConsumers({ fetchImpl })
      const outcome = await consumers['crm.contact']!(makeJob('crm.contact', { lead }))
      expect(outcome).toEqual({
        ok: false,
        classification: testCase.classification,
        code: testCase.code,
      })
    }

    delete process.env.AIRTABLE_API_KEY
    const unconfigured = fakeAirtable([])
    const consumers = createAirtableConsumers({ fetchImpl: unconfigured.fetchImpl })
    const outcome = await consumers['crm.contact']!(makeJob('crm.contact', { lead }))
    expect(outcome).toEqual({
      ok: false,
      classification: 'transient',
      code: 'CRM_NOT_CONFIGURED',
    })
    expect(unconfigured.calls).toEqual([])

    const logged = JSON.stringify(errorSpy.mock.calls)
    expect(logged).not.toContain('pat_test_key')
    expect(logged).not.toContain('ana@acme.es')
  })

  it('AC-034-52: Airtable requests are authenticated and formula values are encoded', async () => {
    configure()
    const { fetchImpl, calls } = fakeAirtable([
      jsonResponse({ records: [] }),
      jsonResponse({ id: 'recNew' }),
    ])
    const consumers = createAirtableConsumers({ fetchImpl })
    const quotedId = `rexiai:quiz:o'neil`

    await consumers['crm.contact']!(makeJob('crm.contact', { lead: quizLead() }, quotedId))

    expect(calls[0].headers).toEqual({
      Authorization: 'Bearer pat_test_key',
      'Content-Type': 'application/json',
    })
    expect(calls[0].url).toContain('%7BQuiz%20Event%20ID%7D')
    expect(formulaOf(calls[0].url)).toBe(`{Quiz Event ID}='rexiai:quiz:o\\'neil'`)
    expect(calls[1].headers.Authorization).toBe('Bearer pat_test_key')
  })
})
