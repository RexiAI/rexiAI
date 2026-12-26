import { validateAdNote } from '../../../src/domain/adNoteValidation.js'
import type { ApiRequest, ApiResponse } from '../httpTypes.js'

import type { AdsStore } from './adsStore.js'
import { errorResponse } from './envelope.js'

type StoreResult<T> = { ok: true; value: T } | { ok: false }

export interface AdsRouteContext {
  req: ApiRequest
  res: ApiResponse
  store: AdsStore
  id?: string
}

async function runStore<T>(operation: () => Promise<T>): Promise<StoreResult<T>> {
  try {
    return { ok: true, value: await operation() }
  } catch {
    return { ok: false }
  }
}

export function dbError(res: ApiResponse): void {
  errorResponse(res, {
    status: 503,
    code: 'ADMIN_DB_NOT_CONFIGURED',
    message: 'Admin database is not configured',
  })
}

function validationError(res: ApiResponse, fields: Record<string, string>): void {
  res.status(400).json({
    error: { code: 'VALIDATION_ERROR', message: 'Validation failed', fields },
  })
}

function notFound(res: ApiResponse): void {
  errorResponse(res, { status: 404, code: 'NOT_FOUND', message: 'Not found' })
}

async function listAds(res: ApiResponse, store: AdsStore): Promise<void> {
  const result = await runStore(() => store.list())
  if (!result.ok) {
    dbError(res)
    return
  }
  res.status(200).json(result.value)
}

async function createAd(req: ApiRequest, res: ApiResponse, store: AdsStore): Promise<void> {
  const validation = validateAdNote(req.body)
  if (!validation.ok) {
    validationError(res, validation.fields)
    return
  }
  const result = await runStore(() => store.create(validation.value))
  if (!result.ok) {
    dbError(res)
    return
  }
  res.status(201).json(result.value)
}

async function updateAd(ctx: AdsRouteContext & { id: string }): Promise<void> {
  const current = await runStore(() => ctx.store.get(ctx.id))
  if (!current.ok) {
    dbError(ctx.res)
    return
  }
  if (current.value === null) {
    notFound(ctx.res)
    return
  }
  const validation = validateAdNote(ctx.req.body, current.value)
  if (!validation.ok) {
    validationError(ctx.res, validation.fields)
    return
  }
  const updated = await runStore(() => ctx.store.update(ctx.id, validation.value))
  if (!updated.ok) {
    dbError(ctx.res)
    return
  }
  if (updated.value === null) {
    notFound(ctx.res)
    return
  }
  ctx.res.status(200).json(updated.value)
}

async function removeAd(res: ApiResponse, store: AdsStore, id: string): Promise<void> {
  const result = await runStore(() => store.remove(id))
  if (!result.ok) {
    dbError(res)
    return
  }
  if (!result.value) {
    notFound(res)
    return
  }
  res.status(204)
  if (res.end) {
    res.end()
  }
}

export async function routeAds(ctx: AdsRouteContext): Promise<void> {
  if (ctx.req.method === 'GET') {
    await listAds(ctx.res, ctx.store)
    return
  }
  if (ctx.req.method === 'POST') {
    await createAd(ctx.req, ctx.res, ctx.store)
    return
  }
  if (!ctx.id) {
    notFound(ctx.res)
    return
  }
  if (ctx.req.method === 'DELETE') {
    await removeAd(ctx.res, ctx.store, ctx.id)
    return
  }
  await updateAd({ ...ctx, id: ctx.id })
}
