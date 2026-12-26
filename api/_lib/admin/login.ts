import { verifyPassword } from '../../../src/domain/adminAuth.js'
import { createSession } from '../../../src/domain/adminSession.js'
import { getClientIp } from '../../../src/domain/rateLimit.js'
import { safeEqualStrings } from '../../../src/domain/safeEqual.js'
import type { ApiRequest, ApiResponse } from '../httpTypes.js'
import { enforceRateLimit, requireMethod } from '../routeGuards.js'

import { LOCKOUT_POLICY, type LoginAttemptStore } from './attemptStore.js'
import { sessionCookie } from './cookie.js'
import { errorResponse, noContent, noStore, setResponseHeader } from './envelope.js'
import {
  lockoutOps,
  resolveAttemptStore,
  resolveLoginConfig,
  UNAVAILABLE,
  type LoginConfig,
  type LoginOutcome,
} from './loginLockout.js'
import { isSameOrigin } from './origin.js'

const POST_ONLY = ['POST']

export interface LoginDeps {
  store?: LoginAttemptStore
  now?: () => number
}

function readCredentials(body: unknown): { username: string; password: string } {
  if (typeof body !== 'object' || body === null) {
    return { username: '', password: '' }
  }
  const record = body as Record<string, unknown>
  return {
    username: typeof record['username'] === 'string' ? record['username'] : '',
    password: typeof record['password'] === 'string' ? record['password'] : '',
  }
}

async function credentialsValid(
  creds: { username: string; password: string },
  config: LoginConfig
): Promise<boolean> {
  const passwordOk = await verifyPassword(creds.password, config.passwordSalt, config.passwordHash)
  const usernameOk = safeEqualStrings(creds.username, config.username)
  return usernameOk && passwordOk
}

async function failedAttemptOutcome(
  store: LoginAttemptStore,
  ipKey: string
): Promise<LoginOutcome> {
  if (!(await lockoutOps.record(store, ipKey))) {
    return UNAVAILABLE
  }
  return {
    type: 'error',
    status: 401,
    code: 'INVALID_CREDENTIALS',
    message: 'Invalid credentials',
  }
}

async function successfulOutcome(
  store: LoginAttemptStore,
  ipKey: string,
  config: LoginConfig,
  deps: LoginDeps
): Promise<LoginOutcome> {
  if (!(await lockoutOps.reset(store, ipKey))) {
    return UNAVAILABLE
  }
  const now = deps.now ? deps.now() : Date.now()
  return { type: 'success', token: createSession(config.username, config.sessionSecret, now) }
}

async function evaluateLogin(
  req: ApiRequest,
  config: LoginConfig,
  deps: LoginDeps
): Promise<LoginOutcome> {
  const store = resolveAttemptStore(config, deps.store)
  if (!store) {
    return UNAVAILABLE
  }
  const ipKey = `${LOCKOUT_POLICY.ipKeyPrefix}${getClientIp(req)}`
  const gate = await lockoutOps.check(store, ipKey)
  if (gate !== 'open') {
    return gate
  }
  const valid = await credentialsValid(readCredentials(req.body), config)
  if (!valid) {
    return failedAttemptOutcome(store, ipKey)
  }
  return successfulOutcome(store, ipKey, config, deps)
}

function sendOutcome(res: ApiResponse, outcome: LoginOutcome): void {
  if (outcome.type === 'success') {
    setResponseHeader(res, 'Set-Cookie', sessionCookie(outcome.token))
    noContent(res)
    return
  }
  if (outcome.retryAfter) {
    setResponseHeader(res, 'Retry-After', outcome.retryAfter)
  }
  errorResponse(res, { status: outcome.status, code: outcome.code, message: outcome.message })
}

/**
 * POST /api/admin/login.
 *
 * Order: method, fail-closed config check (never parses body when unconfigured),
 * CSRF origin, in-memory limiter, durable Upstash lockout BEFORE password verify.
 */
export async function handleLogin(
  req: ApiRequest,
  res: ApiResponse,
  deps: LoginDeps = {}
): Promise<void> {
  noStore(res)
  if (!requireMethod(req, res, POST_ONLY)) {
    return
  }
  const config = resolveLoginConfig(deps.store)
  if (!config) {
    errorResponse(res, {
      status: 503,
      code: 'ADMIN_NOT_CONFIGURED',
      message: 'Admin login is not configured',
    })
    return
  }
  if (!isSameOrigin(req)) {
    errorResponse(res, { status: 403, code: 'FORBIDDEN', message: 'Cross-origin request rejected' })
    return
  }
  if (!enforceRateLimit(req, res, 'admin-login')) {
    return
  }
  sendOutcome(res, await evaluateLogin(req, config, deps))
}
