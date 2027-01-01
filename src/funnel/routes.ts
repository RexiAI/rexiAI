const FUNNEL_ROUTES: Record<string, string> = {
  '/quiz': '/quiz.html',
  '/result': '/result.html',
  '/resultado': '/result.html',
  '/thank-you': '/thank-you.html',
  '/gracias': '/thank-you.html',
  '/privacy': '/index.html',
  '/privacidad': '/index.html',
  '/legal': '/index.html',
  '/aviso-legal': '/index.html',
}

export function resolveFunnelRoute(pathname: string): string | null {
  const clean = pathname.replace(/\/+$/, '')
  return FUNNEL_ROUTES[clean] ?? null
}

export function resolveFunnelRequestUrl(url: string): string | null {
  const [pathname, ...query] = url.split('?')
  const mapped = resolveFunnelRoute(pathname)
  if (!mapped) {
    return null
  }
  return query.length > 0 ? `${mapped}?${query.join('?')}` : mapped
}
