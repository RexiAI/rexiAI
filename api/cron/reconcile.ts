import {
  readCalendarReconcileConfig,
  reconcileBookings,
  type CalendarReconcileConfig,
} from '../_lib/delivery/calReconciliation.js'
import { authorizeCron } from '../_lib/delivery/cronGuard.js'
import { sendError } from '../_lib/delivery/http.js'
import { recoverExpiredLeases } from '../_lib/delivery/outboxRelay.js'
import { resolveStore, type DeliveryHttpDeps } from '../_lib/delivery/quizHttp.js'
import type { DeadLetterNotice } from '../_lib/delivery/store.js'
import type { ApiRequest, ApiResponse } from '../_lib/httpTypes.js'

export interface ReconcileCronDeps extends DeliveryHttpDeps {
  calendarConfig?: CalendarReconcileConfig | null
  fetchImpl?: typeof fetch
  alert?: (notice: DeadLetterNotice) => void | Promise<void>
}

function resolveConfig(deps: ReconcileCronDeps): CalendarReconcileConfig | null {
  if (deps.calendarConfig !== undefined) return deps.calendarConfig
  return readCalendarReconcileConfig()
}

interface ReconcileTarget {
  store: NonNullable<ReturnType<typeof resolveStore>>
  config: CalendarReconcileConfig
  now: Date
}

function reconcileTarget(
  req: ApiRequest,
  res: ApiResponse,
  deps: ReconcileCronDeps
): ReconcileTarget | null {
  if (!authorizeCron(req, res)) return null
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
  const config = resolveConfig(deps)
  if (!config) {
    sendError({
      res,
      status: 503,
      code: 'CALENDAR_NOT_CONFIGURED',
      message: 'Calendar is not configured',
    })
    return null
  }
  const now = deps.now === undefined ? new Date() : deps.now
  return { store, config, now }
}

export async function handleReconcileCron(
  req: ApiRequest,
  res: ApiResponse,
  deps: ReconcileCronDeps = {}
): Promise<void> {
  const target = reconcileTarget(req, res, deps)
  if (!target) return
  const result = await reconcileBookings({
    store: target.store,
    config: target.config,
    fetchImpl: deps.fetchImpl,
    now: target.now,
  })
  if (!result.ok) {
    sendError({
      res,
      status: 502,
      code: 'CALENDAR_UPSTREAM_ERROR',
      message: 'Calendar upstream error',
    })
    return
  }
  const released = await recoverExpiredLeases(target.store, target.now, deps.alert)
  res.status(200).json({
    reconciled: result.reconciled,
    enqueued: result.enqueued,
    released,
  })
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  await handleReconcileCron(req, res)
}
