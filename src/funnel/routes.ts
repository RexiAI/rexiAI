const FUNNEL_ROUTES: Record<string, string> = {
  '/quiz': '/quiz.html',
  '/resultado': '/resultado.html',
  '/result': '/resultado.html',
  '/gracias': '/gracias.html',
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
