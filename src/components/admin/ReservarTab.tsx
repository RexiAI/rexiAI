import { useEffect, useState } from 'react'

import { fetchAdminConfig } from './adminApi'

type EmbedState =
  { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; url: string }

function toEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl)
    if (parsed.protocol !== 'https:') {
      return null
    }
    const trimmed = parsed.pathname.replace(/\/+$/, '')
    // Cal.com keeps its /embed page hidden inside a plain iframe unless the parent
    // loads the official embed script. The same URL with ?embed=true renders inline.
    parsed.pathname = trimmed.endsWith('/embed')
      ? trimmed.slice(0, -'/embed'.length) || '/'
      : trimmed || '/'
    parsed.searchParams.set('embed', 'true')
    return parsed.toString()
  } catch {
    return null
  }
}

async function loadEmbedState(): Promise<EmbedState> {
  const result = await fetchAdminConfig()
  if (!result.ok) {
    return { status: 'error', message: 'El enlace de reserva no está configurado.' }
  }
  const url = toEmbedUrl(result.data.calendarUrl)
  if (!url) {
    return { status: 'error', message: 'El enlace de reserva no es válido.' }
  }
  return { status: 'ready', url }
}

function useEmbedState(): EmbedState {
  const [state, setState] = useState<EmbedState>({ status: 'loading' })
  useEffect(() => {
    let active = true
    void loadEmbedState().then((next) => {
      if (active) setState(next)
    })
    return () => {
      active = false
    }
  }, [])
  return state
}

const SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-popups'

export function ReservarTab() {
  const state = useEmbedState()
  if (state.status === 'loading')
    return <p className="admin-muted">Cargando calendario de reservas…</p>
  if (state.status === 'error')
    return (
      <p className="admin-error" role="alert">
        {state.message}
      </p>
    )
  return (
    <iframe
      title="Reservar cal.diy"
      src={state.url}
      className="admin-embed-frame"
      sandbox={SANDBOX}
    />
  )
}
