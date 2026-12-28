import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { createAirtableConsumers } from '../../api/_lib/delivery/consumers/airtable'
import { createMetaCapiConsumers } from '../../api/_lib/delivery/consumers/metaCapi'
import { createResendConsumers } from '../../api/_lib/delivery/consumers/resend'
import { createMemoryDedupStore } from '../../api/_lib/delivery/dedupStore'
import { createMemoryDeliveryStore } from '../../api/_lib/delivery/memoryStore'
import { handleCalWebhook } from '../../api/cal-webhook'
import { handleOutboxCron } from '../../api/cron/outbox'
import { handleQuizNoEncaja } from '../../api/quiz-noencaja'

import { createMockRes, NOW, postRequest, VALID_NOENCAJA_BODY } from './deliveryTestKit'

const ROOT = process.cwd()

function read(relPath: string): string {
  return readFileSync(resolve(ROOT, relPath), 'utf8')
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) return sourceFiles(full)
    return /\.(ts|tsx|mjs)$/.test(entry) ? [full] : []
  })
}

function envLine(envExample: string, key: string): string {
  const line = envExample.split('\n').find((item) => item.startsWith(`${key}=`))
  return line ?? ''
}

describe('AC-034 Task 15 — environment, documentation and Make retirement', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('AC-034-82: .env.example documents every new server-side variable', () => {
    const envExample = read('.env.example')
    for (const key of [
      'CRON_SECRET',
      'CAL_WEBHOOK_SECRET',
      'AIRTABLE_API_KEY',
      'AIRTABLE_BASE_ID',
      'META_CAPI_TOKEN',
      'OUTBOX_ALERT_WEBHOOK_URL',
    ]) {
      expect(envLine(envExample, key)).toBe(`${key}=`)
      expect(envExample).not.toContain(`VITE_${key}`)
    }
    expect(envLine(envExample, 'AIRTABLE_CONTACTS_TABLE')).toBe('AIRTABLE_CONTACTS_TABLE=Contacts')
    expect(envLine(envExample, 'AIRTABLE_OPPORTUNITIES_TABLE')).toBe(
      'AIRTABLE_OPPORTUNITIES_TABLE=Opportunities'
    )
    expect(envExample).toContain('server-side only')
    const lines = envExample.split('\n')
    const makeIndex = lines.findIndex((line) => line.startsWith('MAKE_QUIZ_WEBHOOK_URL='))
    expect(makeIndex).toBeGreaterThan(0)
    expect(lines.slice(Math.max(0, makeIndex - 2), makeIndex).join('\n')).toMatch(/deprecated/i)
    expect(envExample).toMatch(/delivery ledger/i)
  })

  it('AC-034-83: README documents the asynchronous delivery flow', () => {
    const readme = read('README.md')
    expect(readme).toContain('POST /api/quiz-submit')
    expect(readme).toContain('POST /api/quiz-noencaja')
    expect(readme).toContain('202 { event_id }')
    expect(readme).toContain('/api/submissions/:id')
    expect(readme).toContain('/api/cal-webhook')
    expect(readme).toContain('/api/cron/outbox')
    expect(readme).toContain('/api/cron/reconcile')
    for (const key of [
      'CRON_SECRET',
      'CAL_WEBHOOK_SECRET',
      'AIRTABLE_API_KEY',
      'AIRTABLE_BASE_ID',
      'META_CAPI_TOKEN',
      'OUTBOX_ALERT_WEBHOOK_URL',
    ]) {
      expect(readme).toContain(key)
    }
    expect(readme).toMatch(/Make is no longer the quiz orchestrator/i)
    expect(readme).toMatch(/deprecated for the quiz path/i)
  })

  it('AC-034-84: quiz endpoints contain no synchronous provider orchestration', () => {
    const forbidden = [
      'sendQuizLeadToMake',
      'sendResendEmail',
      'makeWebhook',
      'resendEmail',
      'airtable',
      'metaCapi',
      'graph.facebook',
      'crmSent',
      'visitorEmailSent',
      'operatorEmailSent',
    ]
    for (const sourcePath of ['api/quiz-submit.ts', 'api/quiz-noencaja.ts']) {
      const source = read(sourcePath)
      for (const needle of forbidden) {
        expect(source, `${sourcePath} must not reference ${needle}`).not.toContain(needle)
      }
    }
    const flags = ['crmSent', 'visitorEmailSent', 'operatorEmailSent']
    const staleTests = sourceFiles(resolve(ROOT, 'src/__tests__')).filter((file) => {
      if (file.endsWith('AC-034-15-env-docs.test.ts')) return false
      const content = readFileSync(file, 'utf8')
      return flags.some((flag) => content.includes(flag))
    })
    expect(staleTests).toEqual([])
  })

  it('AC-034-85: missing provider credentials fail explicitly and never fake success', async () => {
    const store = createMemoryDeliveryStore()
    const noStore = createMockRes()
    await handleQuizNoEncaja(postRequest(VALID_NOENCAJA_BODY), noStore.res, { store: null })
    expect(noStore.captured.status).toBe(503)
    expect(noStore.captured.body).toMatchObject({
      error: { code: 'DELIVERY_STORE_NOT_CONFIGURED' },
    })

    delete process.env.CRON_SECRET
    const noCron = createMockRes()
    await handleOutboxCron({ method: 'GET', headers: {} }, noCron.res, { store, now: NOW })
    expect(noCron.captured.status).toBe(503)
    expect(noCron.captured.body).toMatchObject({ error: { code: 'CRON_NOT_CONFIGURED' } })

    delete process.env.CAL_WEBHOOK_SECRET
    const noWebhook = createMockRes()
    await handleCalWebhook(
      { method: 'POST', headers: {}, bodyRaw: '{}', body: {} },
      noWebhook.res,
      { store, now: NOW }
    )
    expect(noWebhook.captured.status).toBe(503)
    expect(noWebhook.captured.body).toMatchObject({
      error: { code: 'CAL_WEBHOOK_NOT_CONFIGURED' },
    })

    delete process.env.RESEND_API_KEY
    const fetchSpy = vi.fn()
    const email = createResendConsumers({
      dedupStore: createMemoryDedupStore(),
      fetchImpl: fetchSpy as unknown as typeof fetch,
    })
    const emailOutcome = await email['email.visitor']!({
      id: 'job-1',
      eventId: 'E',
      eventType: 'email.visitor',
      payload: { lead: { email: 'ana@acme.es' } },
      aggregateType: 'quiz_submission',
      aggregateId: 'E',
      createdAt: NOW.toISOString(),
      publishedAt: null,
      status: 'leased',
      attempts: 0,
      availableAt: NOW.toISOString(),
      leasedUntil: null,
      leaseOwner: 'w1',
      lastError: null,
      deadLetterAt: null,
      sentAt: null,
    })
    expect(emailOutcome).toEqual({
      ok: false,
      classification: 'transient',
      code: 'EMAIL_NOT_CONFIGURED',
    })
    expect(fetchSpy).not.toHaveBeenCalled()

    delete process.env.AIRTABLE_API_KEY
    const airtable = createAirtableConsumers({ fetchImpl: fetchSpy as unknown as typeof fetch })
    const crmOutcome = await airtable['crm.contact']!({
      id: 'job-2',
      eventId: 'E',
      eventType: 'crm.contact',
      payload: { lead: { email: 'ana@acme.es' } },
      aggregateType: 'quiz_submission',
      aggregateId: 'E',
      createdAt: NOW.toISOString(),
      publishedAt: null,
      status: 'leased',
      attempts: 0,
      availableAt: NOW.toISOString(),
      leasedUntil: null,
      leaseOwner: 'w1',
      lastError: null,
      deadLetterAt: null,
      sentAt: null,
    })
    expect(crmOutcome).toEqual({
      ok: false,
      classification: 'transient',
      code: 'CRM_NOT_CONFIGURED',
    })

    delete process.env.META_CAPI_TOKEN
    const meta = createMetaCapiConsumers({
      dedupStore: createMemoryDedupStore(),
      fetchImpl: fetchSpy as unknown as typeof fetch,
    })
    const metaOutcome = await meta['meta.complete']!({
      id: 'job-3',
      eventId: 'E',
      eventType: 'meta.complete',
      payload: { event_id: 'E' },
      aggregateType: 'quiz_submission',
      aggregateId: 'E',
      createdAt: NOW.toISOString(),
      publishedAt: null,
      status: 'leased',
      attempts: 0,
      availableAt: NOW.toISOString(),
      leasedUntil: null,
      leaseOwner: 'w1',
      lastError: null,
      deadLetterAt: null,
      sentAt: null,
    })
    expect(metaOutcome).toEqual({
      ok: false,
      classification: 'transient',
      code: 'META_NOT_CONFIGURED',
    })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it(
    'AC-034-86: outbox schema, relay and secrets gates pass with no hardcoded secrets',
    { timeout: 60000 },
    () => {
      const scripts = [
        '.standards/scripts/lint-outbox-schema.sh',
        '.standards/scripts/check-outbox-relay.sh',
        '.standards/scripts/check-no-hardcoded-secrets.sh',
      ]
      for (const script of scripts) {
        // The standards submodule is not initialized in GitHub CI checkouts.
        if (!existsSync(resolve(ROOT, script))) continue
        const result = spawnSync('bash', [script], { cwd: ROOT, encoding: 'utf8' })
        const output = `${script}\n${result.stdout}\n${result.stderr}`
        expect(result.status, output).toBe(0)
      }

      const productionFiles = [
        ...sourceFiles(resolve(ROOT, 'api')),
        ...sourceFiles(resolve(ROOT, 'src/domain')),
        ...sourceFiles(resolve(ROOT, 'src/pages')),
      ]
      for (const file of productionFiles) {
        const content = readFileSync(file, 'utf8')
        expect(content, file).not.toMatch(/ghp_|github_pat_|sk-[A-Za-z0-9]{20,}|AKIA/)
        expect(content, file).not.toContain('hooks.slack.com')
        expect(content, file).not.toContain('hooks.zapier.com')
      }
    }
  )
})
