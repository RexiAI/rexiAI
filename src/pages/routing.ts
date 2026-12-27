export function isSuccessPath(): boolean {
  if (typeof window === 'undefined') return false
  return window.location.pathname === '/booking/success'
}

// `/privacidad` is accepted as well: the site is Spanish-first and the page is
// linked from the footer, so a Spanish-language link must not 404 into the
// landing page.
//
// `pathname` is read defensively: some tests swap `window.location` for a plain
// `{ href }` stub to prove "no navigation", and that stub has no pathname. A
// missing pathname means "not the privacy page", never a throw.
export function isPrivacyPath(): boolean {
  if (typeof window === 'undefined') return false
  const pathname = window.location?.pathname
  if (typeof pathname !== 'string') return false
  const path = pathname.replace(/\/+$/, '')
  return path === '/privacy' || path === '/privacidad'
}

export function isCancelPath(): boolean {
  if (typeof window === 'undefined') return false
  return window.location.pathname === '/booking/cancel'
}

// `/aviso-legal` is the Spanish alias of `/legal`; same defensive pathname read
// as isPrivacyPath.
export function isLegalNoticePath(): boolean {
  if (typeof window === 'undefined') {
    return false
  }
  const pathname = window.location?.pathname
  if (typeof pathname !== 'string') {
    return false
  }
  const path = pathname.replace(/\/+$/, '')
  return path === '/legal' || path === '/aviso-legal'
}

function normalizedPathname(): string | null {
  if (typeof window === 'undefined') {
    return null
  }
  const pathname = window.location?.pathname
  if (typeof pathname !== 'string') {
    return null
  }
  return pathname.replace(/\/+$/, '')
}

export function isQuizPath(): boolean {
  return normalizedPathname() === '/quiz'
}

export function isResultPath(): boolean {
  const path = normalizedPathname()
  return path === '/result' || path === '/resultado'
}

export const isResultadoPath = isResultPath

export function isLoginPath(): boolean {
  return normalizedPathname() === '/login'
}

export function navigateTo(path: string): void {
  if (typeof window === 'undefined') {
    return
  }
  window.history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}
