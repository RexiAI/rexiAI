// Shared fixture + mock-response helpers for the spec 031 admin API tests.
// Not a test file: vitest only collects *.test.ts / *.spec.ts.
import type { ApiRequest, ApiResponse } from '../../api/_lib/httpTypes'

export const TEST_PASSWORD = 'correct-horse'
// Generated once by scripts/hash-admin-password.mjs for TEST_PASSWORD.
export const TEST_SALT = '46d6f0f926f85df367cfc8054d4d2c1e'
export const TEST_HASH =
  '3a153b16188329d8f88872e81a202d2f34fc71a7596d14f11b8160138fe8058872bf0972b3b37e0e64cf71a96553951a6687981037a96612fc343390fc921bbe'
export const TEST_SESSION_SECRET = 'test-admin-session-secret'
export const TEST_ORIGIN = { host: 'www.rexi-ai.com', origin: 'https://www.rexi-ai.com' }

export interface CapturedResponse {
  status: number
  body: unknown
  headers: Record<string, string>
  ended: boolean
}

export function createMockRes(): { res: ApiResponse; captured: CapturedResponse } {
  const captured: CapturedResponse = { status: 0, body: null, headers: {}, ended: false }
  const res: ApiResponse = {
    status(code: number) {
      captured.status = code
      return res
    },
    json(payload: unknown) {
      captured.body = payload
    },
    setHeader(name: string, value: string | number | readonly string[]) {
      captured.headers[name.toLowerCase()] = String(value)
    },
    end() {
      captured.ended = true
    },
  }
  return { res, captured }
}

/** Set the admin login env vars (Upstash defaults included) for a test. */
export function setAdminEnv(overrides: Record<string, string | undefined> = {}): void {
  const values: Record<string, string | undefined> = {
    ADMIN_USERNAME: 'admin',
    ADMIN_PASSWORD_SALT: TEST_SALT,
    ADMIN_PASSWORD_HASH: TEST_HASH,
    ADMIN_SESSION_SECRET: TEST_SESSION_SECRET,
    UPSTASH_REDIS_REST_URL: 'https://upstash.invalid',
    UPSTASH_REDIS_REST_TOKEN: 'upstash-test-token',
    ADMIN_CALENDAR_URL: 'https://cal.diy/owner',
    ...overrides,
  }
  for (const [name, value] of Object.entries(values)) {
    if (value === undefined) {
      delete process.env[name]
    } else {
      process.env[name] = value
    }
  }
}

export function loginRequest(
  body: unknown,
  headers: Record<string, string> = TEST_ORIGIN,
  extra: Partial<ApiRequest> = {}
): ApiRequest {
  return { method: 'POST', headers, body, ...extra }
}
