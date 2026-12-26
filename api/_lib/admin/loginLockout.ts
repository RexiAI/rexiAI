import {
  createUpstashAttemptStore,
  LOCKOUT_POLICY,
  type LoginAttemptStore,
} from './attemptStore.js'
import { envValue, readCoreAdminConfig, type AdminCoreConfig } from './env.js'

const RETRY_AFTER_SECONDS = String(LOCKOUT_POLICY.windowSeconds)

export interface LoginConfig extends AdminCoreConfig {
  upstashUrl: string | null
  upstashToken: string | null
}

export type LoginOutcome =
  | { type: 'success'; token: string }
  | {
      type: 'error'
      status: number
      code: string
      message: string
      retryAfter?: string
    }

export const UNAVAILABLE: LoginOutcome = {
  type: 'error',
  status: 503,
  code: 'ADMIN_NOT_CONFIGURED',
  message: 'Admin login is not configured',
}

function upstashPair(): { url: string; token: string } | null {
  const url = envValue('UPSTASH_REDIS_REST_URL')
  const token = envValue('UPSTASH_REDIS_REST_TOKEN')
  return url && token ? { url, token } : null
}

export function resolveLoginConfig(injectedStore?: LoginAttemptStore): LoginConfig | null {
  const core = readCoreAdminConfig()
  if (!core) {
    return null
  }
  if (injectedStore) {
    return { ...core, upstashUrl: null, upstashToken: null }
  }
  const pair = upstashPair()
  return pair ? { ...core, upstashUrl: pair.url, upstashToken: pair.token } : null
}

export function resolveAttemptStore(
  config: LoginConfig,
  injected?: LoginAttemptStore
): LoginAttemptStore | null {
  if (injected) {
    return injected
  }
  if (config.upstashUrl === null || config.upstashToken === null) {
    return null
  }
  return createUpstashAttemptStore(config.upstashUrl, config.upstashToken)
}

export const lockoutOps = {
  async check(store: LoginAttemptStore, ipKey: string): Promise<'open' | LoginOutcome> {
    try {
      const ip = await store.failures(ipKey)
      const global = await store.failures(LOCKOUT_POLICY.globalKey)
      if (ip >= LOCKOUT_POLICY.perIpLimit || global >= LOCKOUT_POLICY.globalLimit) {
        return {
          type: 'error',
          status: 429,
          code: 'TOO_MANY_ATTEMPTS',
          message: 'Too many login attempts',
          retryAfter: RETRY_AFTER_SECONDS,
        }
      }
      return 'open'
    } catch {
      return UNAVAILABLE
    }
  },
  async record(store: LoginAttemptStore, ipKey: string): Promise<boolean> {
    try {
      await store.recordFailure(ipKey)
      await store.recordFailure(LOCKOUT_POLICY.globalKey)
      return true
    } catch {
      return false
    }
  },
  async reset(store: LoginAttemptStore, ipKey: string): Promise<boolean> {
    try {
      await store.reset(ipKey)
      return true
    } catch {
      return false
    }
  },
}
