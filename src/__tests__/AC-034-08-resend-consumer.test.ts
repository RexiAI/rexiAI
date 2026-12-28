import { afterEach, describe, expect, it, vi } from 'vitest'

import { createResendConsumers } from '../../api/_lib/delivery/consumers/resend'
import { createMemoryDedupStore } from '../../api/_lib/delivery/dedupStore'
import type { OutboxJobRow } from '../../api/_lib/delivery/types'
import {
  buildNoEncajaOperatorEmail,
  buildQuizOperatorEmail,
} from '../../api/_lib/quiz/quizEmailBody'
import { buildVisitorDiagnosticEmail } from '../../api/_lib/quiz/visitorDiagnosticEmail'

import { EVENT_ID, noEncajaLead, quizLead } from './deliveryTestKit'

const RESEND_URL = 'https://api.resend.com/emails'

function job(eventType: OutboxJobRow['eventType'], payload: Record<string, unknown>): OutboxJobRow {
  return {
    id: 'job-1',
    eventId: EVENT_ID,
    eventType,
    payload,
    aggregateType: 'quiz_submission',
    aggregateId: EVENT_ID,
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

function configureResend() {
  process.env.RESEND_API_KEY = 're_test_key'
  process.env.RESEND_FROM = 'RexiAI <info@rexi-ai.com>'
  process.env.OPERATOR_EMAIL = 'ops@rexi-ai.com'
  delete process.env.VITE_LEGAL_EMAIL
}

interface SentCall {
  url: string
  headers: Record<string, string>
  body: Record<string, unknown>
}

function captureFetch(responses: Array<unknown>) {
  const queue = [...responses]
  const calls: SentCall[] = []
  const fetchImpl = vi.fn(
    async (url: string, init: { headers: Record<string, string>; body: string }) => {
      calls.push({ url, headers: init.headers, body: JSON.parse(init.body) })
      return queue.shift()
    }
  )
  return { fetchImpl: fetchImpl as unknown as typeof fetch, calls }
}

function consumersWith(dedupStore = createMemoryDedupStore(), responses: Array<unknown> = []) {
  const capture = captureFetch(responses)
  return {
    dedupStore,
    ...capture,
    consumers: createResendConsumers({ dedupStore, fetchImpl: capture.fetchImpl }),
  }
}

describe('AC-034 Task 8 — Resend consumers', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('AC-034-42: visitor job uses the stable visitor idempotency key and diagnostic email', async () => {
    configureResend()
    const lead = quizLead()
    const { consumers, calls } = consumersWith(undefined, [{ ok: true, status: 200 }])

    const outcome = await consumers['email.visitor']!(
      job('email.visitor', { event_id: EVENT_ID, kind: 'quiz', lead })
    )

    expect(outcome).toEqual({ ok: true })
    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe(RESEND_URL)
    expect(calls[0].headers['Idempotency-Key']).toBe(`${EVENT_ID}:visitor`)
    expect(calls[0].body.to).toEqual(['ana@acme.es'])
    const expected = buildVisitorDiagnosticEmail(lead)
    expect(calls[0].body.subject).toBe(expected.subject)
    expect(calls[0].body.html).toBe(expected.html)
  })

  it('AC-034-43: operator job uses the stable operator key and the right template per kind', async () => {
    configureResend()
    const { consumers, calls } = consumersWith(undefined, [
      { ok: true, status: 200 },
      { ok: true, status: 200 },
    ])
    const quiz = quizLead()
    const noEncaja = noEncajaLead()
    const noEncajaEvent = 'rexiai:quiz:123e4567-e89b-42d3-a456-426614174099'

    await consumers['email.operator']!(
      job('email.operator', { event_id: EVENT_ID, kind: 'quiz', lead: quiz })
    )
    const noEncajaJob = {
      ...job('email.operator', { event_id: noEncajaEvent, kind: 'noencaja', lead: noEncaja }),
      eventId: noEncajaEvent,
    }
    await consumers['email.operator']!(noEncajaJob)

    expect(calls[0].headers['Idempotency-Key']).toBe(`${EVENT_ID}:operator`)
    expect(calls[1].headers['Idempotency-Key']).toBe(`${noEncajaEvent}:operator`)
    expect(calls[0].body.subject).toBe(buildQuizOperatorEmail(quiz).subject)
    expect(calls[1].body.subject).toBe(buildNoEncajaOperatorEmail(noEncaja).subject)
    expect(calls[0].body.to).toEqual(['ops@rexi-ai.com'])
  })

  it('AC-034-44: dedup store short-circuits processed messages and records success', async () => {
    configureResend()
    const lead = quizLead()
    const dedupStore = createMemoryDedupStore()
    await dedupStore.markProcessed('email.visitor', `${EVENT_ID}:visitor`)
    const { consumers, fetchImpl } = consumersWith(dedupStore, [{ ok: true, status: 200 }])

    const skipped = await consumers['email.visitor']!(
      job('email.visitor', { event_id: EVENT_ID, kind: 'quiz', lead })
    )
    expect(skipped).toEqual({ ok: true })
    expect(fetchImpl).not.toHaveBeenCalled()

    const fresh = createMemoryDedupStore()
    const second = consumersWith(fresh, [{ ok: true, status: 200 }])
    const sent = await second.consumers['email.visitor']!(
      job('email.visitor', { event_id: EVENT_ID, kind: 'quiz', lead })
    )
    expect(sent).toEqual({ ok: true })
    expect(await fresh.alreadyProcessed('email.visitor', `${EVENT_ID}:visitor`)).toBe(true)
  })

  it('AC-034-45: Resend errors are classified transient or permanent', async () => {
    configureResend()
    const lead = quizLead()
    const cases: Array<{ response: unknown; classification: string; code: string }> = [
      { response: { ok: false, status: 429 }, classification: 'transient', code: 'HTTP_429' },
      { response: { ok: false, status: 500 }, classification: 'transient', code: 'HTTP_500' },
      { response: { ok: false, status: 400 }, classification: 'permanent', code: 'HTTP_400' },
      { response: { ok: false, status: 422 }, classification: 'permanent', code: 'HTTP_422' },
      { response: { ok: false, status: 401 }, classification: 'transient', code: 'HTTP_401' },
      { response: { ok: false, status: 403 }, classification: 'transient', code: 'HTTP_403' },
      { response: { ok: false, status: 404 }, classification: 'transient', code: 'HTTP_404' },
    ]
    for (const testCase of cases) {
      const { consumers } = consumersWith(createMemoryDedupStore(), [testCase.response])
      const outcome = await consumers['email.visitor']!(
        job('email.visitor', { event_id: EVENT_ID, kind: 'quiz', lead })
      )
      expect(outcome).toEqual({
        ok: false,
        classification: testCase.classification,
        code: testCase.code,
      })
    }

    const network = consumersWith(createMemoryDedupStore(), [])
    const rejecting = createResendConsumers({
      dedupStore: createMemoryDedupStore(),
      fetchImpl: vi.fn().mockRejectedValue(new Error('timeout')) as unknown as typeof fetch,
    })
    const netOutcome = await rejecting['email.visitor']!(
      job('email.visitor', { event_id: EVENT_ID, kind: 'quiz', lead })
    )
    expect(netOutcome).toEqual({ ok: false, classification: 'transient', code: 'NETWORK' })
    expect(network.fetchImpl).not.toHaveBeenCalled()

    delete process.env.RESEND_API_KEY
    const unconfigured = consumersWith(createMemoryDedupStore(), [])
    const missing = await unconfigured.consumers['email.visitor']!(
      job('email.visitor', { event_id: EVENT_ID, kind: 'quiz', lead })
    )
    expect(missing).toEqual({
      ok: false,
      classification: 'transient',
      code: 'EMAIL_NOT_CONFIGURED',
    })
    expect(unconfigured.fetchImpl).not.toHaveBeenCalled()
  })

  it('AC-034-46: Resend failures never log PII, secrets or provider response bodies', async () => {
    configureResend()
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    const lead = quizLead()
    const providerBody = JSON.stringify({
      message: 'key re_test_key rejected for ana@acme.es',
      fragment: 're_test_key',
    })
    const { consumers } = consumersWith(createMemoryDedupStore(), [
      { ok: false, status: 500, text: async () => providerBody },
    ])

    const outcome = await consumers['email.visitor']!(
      job('email.visitor', { event_id: EVENT_ID, kind: 'quiz', lead })
    )

    expect(outcome).toEqual({ ok: false, classification: 'transient', code: 'HTTP_500' })
    const logged = JSON.stringify([...errorSpy.mock.calls, ...logSpy.mock.calls])
    expect(logged).not.toContain('ana@acme.es')
    expect(logged).not.toContain('re_test_key')
    expect(logged).not.toContain('fragment')
    expect(logged).not.toContain('<html')
  })
})
