// tests/e2e/admin-login.e2e.ts — spec 031 Task 8, scenarios AC-031-43..AC-031-46.
//
// Self-contained plain-node script, ZERO npm imports (004 D4 contract):
//   REXI_E2E_ADMIN_URL=https://<preview> \
//   REXI_E2E_ADMIN_USERNAME=<user> \
//   REXI_E2E_ADMIN_PASSWORD=<pass> \
//   node tests/e2e/admin-login.e2e.ts
//
// Playwright-MCP playbook (same contract when executed by the e2e-runner):
//   1. AC-031-43: navigate to `${REXI_E2E_ADMIN_URL}/`; inspect header, footer,
//      and all `a[href]`; assert no link points to `/login`.
//   2. AC-031-44: navigate to `${REXI_E2E_ADMIN_URL}/login`; fill Usuario with
//      REXI_E2E_ADMIN_USERNAME and Contraseña with a wrong value; submit;
//      assert a generic error is shown and no `[role="tablist"]` appears.
//   3. AC-031-45: submit REXI_E2E_ADMIN_USERNAME + REXI_E2E_ADMIN_PASSWORD;
//      assert `[role="tablist"]` renders with gradient active tab "Calendario"
//      plus tabs "Reservar", "Anuncios Meta", and "Resumen"; click "Cerrar sesión"
//      and assert the login form returns.
//   4. AC-031-46: log in again, reload the page, and assert `[role="tablist"]`
//      renders without logging in again.
/* global process, fetch */

const TAG = 'admin-login'
const BASE_URL = (process.env.REXI_E2E_ADMIN_URL || '').replace(/\/+$/, '')
const USERNAME = process.env.REXI_E2E_ADMIN_USERNAME || ''
const PASSWORD = process.env.REXI_E2E_ADMIN_PASSWORD || ''

function assert(condition: unknown, message: string): void {
  if (!condition) {
    process.stderr.write(`[e2e:${TAG}] ASSERT FAILED: ${message}\n`)
    process.exitCode = 1
    throw new Error(message)
  }
  process.stdout.write(`[e2e:${TAG}] ok: ${message}\n`)
}

function readCookiePair(response: Response): string {
  const header = response.headers.get('set-cookie') || ''
  return header.split(';')[0] || ''
}

async function checkPublicSiteHasNoLoginLink(): Promise<void> {
  const res = await fetch(`${BASE_URL}/`)
  assert(res.ok, 'AC-031-43: landing page responds 200')
  const html = await res.text()
  assert(!/href=["']\/login/i.test(html), 'AC-031-43: public landing HTML has no link to /login')
}

async function checkWrongPasswordRejected(): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: BASE_URL },
    body: JSON.stringify({ username: USERNAME, password: `${PASSWORD}-wrong` }),
  })
  assert(res.status === 401, `AC-031-44: wrong password rejected with 401 (got ${res.status})`)
  assert(!res.headers.get('set-cookie'), 'AC-031-44: wrong password sets no session cookie')
}

async function loginAndGetCookie(): Promise<string> {
  const res = await fetch(`${BASE_URL}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: BASE_URL },
    body: JSON.stringify({ username: USERNAME, password: PASSWORD }),
  })
  assert(res.status === 204, `AC-031-45: valid credentials return 204 (got ${res.status})`)
  const cookie = readCookiePair(res)
  assert(cookie.startsWith('admin_session='), 'AC-031-45: session cookie issued')
  return cookie
}

async function checkSessionSurvivesReload(cookie: string): Promise<void> {
  const sessionRes = await fetch(`${BASE_URL}/api/admin/session`, {
    headers: { Cookie: cookie },
  })
  assert(
    sessionRes.status === 200,
    `AC-031-46: session persists across reloads (got ${sessionRes.status})`
  )
}

async function checkLogoutClearsSession(cookie: string): Promise<void> {
  const logoutRes = await fetch(`${BASE_URL}/api/admin/logout`, {
    method: 'POST',
    headers: { Origin: BASE_URL, Cookie: cookie },
  })
  assert(logoutRes.status === 204, `AC-031-45: logout responds 204 (got ${logoutRes.status})`)
  const cleared = logoutRes.headers.get('set-cookie') || ''
  assert(/Max-Age=0/i.test(cleared), 'AC-031-45: logout clears admin_session cookie')
}

async function main(): Promise<void> {
  if (!BASE_URL || !USERNAME || !PASSWORD) {
    throw new Error(
      'Set REXI_E2E_ADMIN_URL, REXI_E2E_ADMIN_USERNAME, and REXI_E2E_ADMIN_PASSWORD to run'
    )
  }
  await checkPublicSiteHasNoLoginLink()
  await checkWrongPasswordRejected()
  const cookie = await loginAndGetCookie()
  await checkSessionSurvivesReload(cookie)
  await checkLogoutClearsSession(cookie)
  process.stdout.write(`[e2e:${TAG}] AC-031-43..AC-031-46 PASSED\n`)
}

void main()
