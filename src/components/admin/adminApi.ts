import type { AdNote, AdNoteFields } from '../../domain/adTypes'
import type { AdminBooking } from '../../domain/adminWeek'

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; code?: string; fields?: Record<string, string> }

interface ErrorPayload {
  error?: { code?: string; fields?: Record<string, string> }
}

async function readErrorBody(response: Response): Promise<ErrorPayload> {
  try {
    return (await response.json()) as ErrorPayload
  } catch {
    return {}
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<ApiResult<T>> {
  const response = await fetch(url, { credentials: 'same-origin', ...init })
  if (!response.ok) {
    const body = await readErrorBody(response)
    return {
      ok: false,
      status: response.status,
      code: body.error?.code,
      fields: body.error?.fields,
    }
  }
  if (response.status === 204) {
    return { ok: true, data: undefined as T }
  }
  return { ok: true, data: (await response.json()) as T }
}

function jsonInit(method: string, payload: unknown): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }
}

export function fetchAdminSession(): Promise<ApiResult<{ username: string }>> {
  return requestJson<{ username: string }>('/api/admin/session')
}

export function submitAdminLogin(username: string, password: string): Promise<ApiResult<void>> {
  return requestJson<void>('/api/admin/login', jsonInit('POST', { username, password }))
}

export function submitAdminLogout(): Promise<ApiResult<void>> {
  return requestJson<void>('/api/admin/logout', { method: 'POST' })
}

export function fetchAdminConfig(): Promise<ApiResult<{ calendarUrl: string }>> {
  return requestJson<{ calendarUrl: string }>('/api/admin/config')
}

export function fetchAdminBookings(from: string, to: string): Promise<ApiResult<AdminBooking[]>> {
  const params = new URLSearchParams({ from, to })
  return requestJson<AdminBooking[]>(`/api/admin/bookings?${params.toString()}`)
}

export function fetchAdminAds(): Promise<ApiResult<AdNote[]>> {
  return requestJson<AdNote[]>('/api/admin/ads')
}

export function createAdminAd(fields: AdNoteFields): Promise<ApiResult<AdNote>> {
  return requestJson<AdNote>('/api/admin/ads', jsonInit('POST', fields))
}

export function updateAdminAd(id: string, fields: AdNoteFields): Promise<ApiResult<AdNote>> {
  return requestJson<AdNote>(`/api/admin/ads/${encodeURIComponent(id)}`, jsonInit('PUT', fields))
}

export function deleteAdminAd(id: string): Promise<ApiResult<void>> {
  return requestJson<void>(`/api/admin/ads/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
