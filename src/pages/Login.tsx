import { useCallback, useEffect, useState } from 'react'

import { AdminTabs } from '../components/admin/AdminTabs'
import { LoginForm } from '../components/admin/LoginForm'
import { fetchAdminSession } from '../components/admin/adminApi'
import '../components/admin/adminPanel.css'

type SessionState =
  { status: 'loading' } | { status: 'anonymous' } | { status: 'authenticated'; username: string }

interface LoginPageProps {
  initialWeekStart?: string
}

function restoreRobotsMeta(
  existing: HTMLMetaElement | null,
  meta: HTMLMetaElement,
  previous: string | null
): void {
  if (!existing) {
    meta.remove()
    return
  }
  if (previous !== null) {
    existing.setAttribute('content', previous)
  }
}

function applyNoIndexMeta(): () => void {
  const existing = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
  const previous = existing?.getAttribute('content') ?? null
  const meta = existing ?? document.createElement('meta')
  meta.setAttribute('name', 'robots')
  meta.setAttribute('content', 'noindex')
  if (!existing) {
    document.head.appendChild(meta)
  }
  return () => restoreRobotsMeta(existing, meta, previous)
}

function useAdminSession() {
  const [session, setSession] = useState<SessionState>({ status: 'loading' })
  const refresh = useCallback(() => {
    void fetchAdminSession().then((res) => {
      setSession(
        res.ok ? { status: 'authenticated', username: res.data.username } : { status: 'anonymous' }
      )
    })
  }, [])
  useEffect(() => {
    refresh()
  }, [refresh])
  return { session, refresh, clear: () => setSession({ status: 'anonymous' }) }
}

function LoadingView() {
  return (
    <main className="admin-page">
      <p className="admin-muted">Comprobando sesión…</p>
    </main>
  )
}

export function Login({ initialWeekStart }: LoginPageProps = {}) {
  useEffect(() => applyNoIndexMeta(), [])
  const { session, refresh, clear } = useAdminSession()
  if (session.status === 'loading') return <LoadingView />
  if (session.status === 'anonymous') return <LoginForm onSuccess={refresh} />
  return (
    <AdminTabs
      username={session.username}
      onLoggedOut={clear}
      initialWeekStart={initialWeekStart}
    />
  )
}
