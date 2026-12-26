import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { handleAds } from '../../api/_lib/admin/ads'
import type { AdsStore } from '../../api/_lib/admin/adsStore'
import { createSession } from '../domain/adminSession'
import type { AdNote, AdNoteFields } from '../domain/adTypes'

import { createMockRes, setAdminEnv, TEST_ORIGIN, TEST_SESSION_SECRET } from './adminApiHarness'

const originalEnv = { ...process.env }
const NOTE_ID = '11111111-1111-4111-8111-111111111111'

function headers(withCookie = true, origin: string = TEST_ORIGIN.origin): Record<string, string> {
  const out: Record<string, string> = { host: TEST_ORIGIN.host, origin }
  if (withCookie) {
    out['cookie'] = `admin_session=${createSession('admin', TEST_SESSION_SECRET, Date.now())}`
  }
  return out
}

function createFakeAdsStore(): { store: AdsStore; notes: AdNote[] } {
  const notes: AdNote[] = []
  let tick = 0

  const nextTimestamp = () => {
    tick += 1
    return `2027-01-0${tick}T00:00:00.000Z`
  }

  const store: AdsStore = {
    async list() {
      return [...notes]
    },
    async get(id) {
      return notes.find((n) => n.id === id) ?? null
    },
    async create(input: AdNoteFields) {
      const note: AdNote = {
        ...input,
        id: NOTE_ID,
        created_at: nextTimestamp(),
        updated_at: nextTimestamp(),
      }
      notes.push(note)
      return note
    },
    async update(id, input) {
      const index = notes.findIndex((n) => n.id === id)
      if (index === -1) return null
      const updated: AdNote = {
        ...input,
        id,
        created_at: notes[index]!.created_at,
        updated_at: nextTimestamp(),
      }
      notes[index] = updated
      return updated
    },
    async remove(id) {
      const index = notes.findIndex((n) => n.id === id)
      if (index === -1) return false
      notes.splice(index, 1)
      return true
    },
  }
  return { store, notes }
}

function validCreateBody() {
  return {
    campaign_name: 'Auditoría IA – Madrid',
    objective: 'LEADS',
    start_date: '2027-01-01',
    spend_cents: 31000,
  }
}

describe('AC-031 Task 11 — ads notes API', () => {
  beforeEach(() => {
    setAdminEnv({ DATABASE_URL: 'postgres://test' })
  })

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  it('AC-031-56: create returns 201 and the note appears in the list', async () => {
    const { store } = createFakeAdsStore()
    const created = createMockRes()
    await handleAds({ method: 'POST', headers: headers(), body: validCreateBody() }, created.res, {
      store,
    })
    expect(created.captured.status).toBe(201)
    expect(created.captured.body).toMatchObject({
      campaign_name: 'Auditoría IA – Madrid',
      objective: 'LEADS',
      spend_cents: 31000,
    })

    const listed = createMockRes()
    await handleAds({ method: 'GET', headers: headers() }, listed.res, { store })
    expect(listed.captured.status).toBe(200)
    expect(JSON.stringify(listed.captured.body)).toContain('Auditoría IA – Madrid')
  })

  it('AC-031-57: update changes spend and records a newer updated_at', async () => {
    const { store } = createFakeAdsStore()
    const created = createMockRes()
    await handleAds({ method: 'POST', headers: headers(), body: validCreateBody() }, created.res, {
      store,
    })
    const original = created.captured.body as AdNote

    const updated = createMockRes()
    await handleAds(
      {
        method: 'PUT',
        headers: headers(),
        body: { spend_cents: 35000 },
      },
      updated.res,
      { store, id: NOTE_ID }
    )
    expect(updated.captured.status).toBe(200)
    const note = updated.captured.body as AdNote
    expect(note.spend_cents).toBe(35000)
    expect(Date.parse(note.updated_at)).toBeGreaterThan(Date.parse(original.updated_at))
  })

  it('AC-031-58: deleting an unknown id returns 404 NOT_FOUND', async () => {
    const { store } = createFakeAdsStore()
    const { res, captured } = createMockRes()
    await handleAds({ method: 'DELETE', headers: headers() }, res, {
      store,
      id: '22222222-2222-4222-8222-222222222222',
    })
    expect(captured.status).toBe(404)
    expect(captured.body).toEqual({
      error: { code: 'NOT_FOUND', message: expect.any(String) },
    })
  })

  it('AC-031-59: missing cookie is 401 and cross-origin mutation is 403', async () => {
    const { store } = createFakeAdsStore()
    const noCookie = createMockRes()
    await handleAds({ method: 'GET', headers: headers(false) }, noCookie.res, { store })
    expect(noCookie.captured.status).toBe(401)

    const crossOrigin = createMockRes()
    await handleAds(
      {
        method: 'POST',
        headers: headers(true, 'https://evil.example'),
        body: validCreateBody(),
      },
      crossOrigin.res,
      { store }
    )
    expect(crossOrigin.captured.status).toBe(403)
  })

  it('AC-031-60: unset DATABASE_URL fails closed with 503 ADMIN_DB_NOT_CONFIGURED', async () => {
    setAdminEnv({ DATABASE_URL: undefined })
    const { res, captured } = createMockRes()
    await handleAds({ method: 'GET', headers: headers() }, res)
    expect(captured.status).toBe(503)
    expect(captured.body).toEqual({
      error: { code: 'ADMIN_DB_NOT_CONFIGURED', message: expect.any(String) },
    })
  })
})
