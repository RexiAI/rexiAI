import { noStore } from './_lib/admin/envelope.js'
import { sendError } from './_lib/delivery/http.js'
import { resolveStore, type DeliveryHttpDeps } from './_lib/delivery/quizHttp.js'
import { buildSubmissionStatus } from './_lib/delivery/submissionStatus.js'
import type { ApiRequest, ApiResponse } from './_lib/httpTypes.js'
import { requireMethod } from './_lib/routeGuards.js'

const GET_ONLY = ['GET']

function readEventId(req: ApiRequest): string {
  const raw = req.query?.['id']
  const value = Array.isArray(raw) ? raw[0] : raw
  return typeof value === 'string' ? value.trim() : ''
}

function statusTarget(
  req: ApiRequest,
  res: ApiResponse,
  deps: DeliveryHttpDeps
): { store: NonNullable<ReturnType<typeof resolveStore>>; id: string } | null {
  const id = readEventId(req)
  if (!id) {
    sendError({ res, status: 400, code: 'INVALID_EVENT_ID', message: 'Missing event id' })
    return null
  }
  const store = resolveStore(deps)
  if (!store) {
    sendError({
      res,
      status: 503,
      code: 'DELIVERY_STORE_NOT_CONFIGURED',
      message: 'Delivery store is not configured',
    })
    return null
  }
  return { store, id }
}

export async function handleSubmissions(
  req: ApiRequest,
  res: ApiResponse,
  deps: DeliveryHttpDeps = {}
): Promise<void> {
  if (!requireMethod(req, res, GET_ONLY)) return
  noStore(res)
  const target = statusTarget(req, res, deps)
  if (!target) return
  try {
    const found = await target.store.getEventWithJobs(target.id)
    if (!found) {
      sendError({
        res,
        status: 404,
        code: 'SUBMISSION_NOT_FOUND',
        message: 'Submission not found',
      })
      return
    }
    res.status(200).json(buildSubmissionStatus(target.id, found.jobs))
  } catch {
    sendError({
      res,
      status: 503,
      code: 'DELIVERY_STORE_ERROR',
      message: 'Delivery store unavailable',
    })
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  await handleSubmissions(req, res)
}
