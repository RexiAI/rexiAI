import { Redis } from '@upstash/redis'

const LOCKOUT_WINDOW_SECONDS = 15 * 60

export const LOCKOUT_POLICY = {
  windowSeconds: LOCKOUT_WINDOW_SECONDS,
  windowMs: LOCKOUT_WINDOW_SECONDS * 1000,
  perIpLimit: 5,
  globalLimit: 20,
  ipKeyPrefix: 'admin-login:fail:ip:',
  globalKey: 'admin-login:fail:global',
} as const

export interface LoginAttemptStore {
  recordFailure(key: string): Promise<number>
  failures(key: string): Promise<number>
  reset(key: string): Promise<void>
}

/** Durable brute-force counter in Upstash Redis with a 15-minute TTL. */
export function createUpstashAttemptStore(url: string, token: string): LoginAttemptStore {
  const redis = new Redis({ url, token })
  return {
    async recordFailure(key) {
      const count = await redis.incr(key)
      if (count === 1) {
        await redis.expire(key, LOCKOUT_POLICY.windowSeconds)
      }
      return Number(count)
    },
    async failures(key) {
      const value = await redis.get<number | string | null>(key)
      return Number(value ?? 0)
    },
    async reset(key) {
      await redis.del(key)
    },
  }
}

interface MemoryEntry {
  count: number
  expiresAt: number
}

/** In-memory test double mirroring the Upstash TTL semantics. */
export class MemoryAttemptStore implements LoginAttemptStore {
  private readonly entries = new Map<string, MemoryEntry>()
  private readonly now: () => number

  constructor(now: () => number = () => Date.now()) {
    this.now = now
  }

  private liveEntry(key: string): MemoryEntry | null {
    const entry = this.entries.get(key)
    if (!entry) {
      return null
    }
    if (this.now() >= entry.expiresAt) {
      this.entries.delete(key)
      return null
    }
    return entry
  }

  async recordFailure(key: string): Promise<number> {
    const current = this.liveEntry(key)
    const next: MemoryEntry = current
      ? { count: current.count + 1, expiresAt: current.expiresAt }
      : { count: 1, expiresAt: this.now() + LOCKOUT_POLICY.windowMs }
    this.entries.set(key, next)
    return next.count
  }

  async failures(key: string): Promise<number> {
    const current = this.liveEntry(key)
    return current ? current.count : 0
  }

  async reset(key: string): Promise<void> {
    this.entries.delete(key)
  }
}
