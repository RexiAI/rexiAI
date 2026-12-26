import { useCallback, useEffect, useState } from 'react'

import type { AdNote } from '../../domain/adTypes'

import { fetchAdminAds } from './adminApi'

export interface AdminAdsState {
  notes: AdNote[]
  loading: boolean
  error: string | null
  reload: () => void
}

export function nextTabIndex(key: string, current: number, count: number): number | null {
  if (key === 'ArrowRight') return (current + 1) % count
  if (key === 'ArrowLeft') return (current - 1 + count) % count
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  return null
}

export function useAdminAds(activeTabId: string): AdminAdsState {
  const [notes, setNotes] = useState<AdNote[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reloadTick, setReloadTick] = useState(0)
  const needsAds = activeTabId === 'anuncios' || activeTabId === 'resumen'

  useEffect(() => {
    if (!needsAds) return
    let active = true
    void fetchAdminAds().then((res) => {
      if (!active) return
      setLoading(false)
      if (!res.ok) {
        setError('No se pudieron cargar las notas de anuncios.')
        return
      }
      setError(null)
      setNotes(res.data)
    })
    return () => {
      active = false
    }
  }, [needsAds, reloadTick])

  const reload = useCallback(() => {
    setLoading(true)
    setReloadTick((tick) => tick + 1)
  }, [])

  return { notes, loading, error, reload }
}
