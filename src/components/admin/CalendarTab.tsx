import { useEffect, useState } from 'react'

import {
  addIsoDays,
  buildWeekColumns,
  formatMadridTime,
  getMondayOfWeek,
  toMadridIsoDate,
  type AdminBooking,
  type WeekDayColumn,
} from '../../domain/adminWeek'

import { fetchAdminBookings } from './adminApi'

interface CalendarTabProps {
  initialWeekStart?: string
}

type WeekState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; bookings: AdminBooking[] }

function useWeekBookings(weekStart: string, weekEnd: string): WeekState {
  const [loaded, setLoaded] = useState<{ key: string; state: WeekState } | null>(null)
  const key = `${weekStart}:${weekEnd}`
  useEffect(() => {
    let active = true
    void fetchAdminBookings(weekStart, weekEnd).then((res) => {
      if (!active) return
      const next: WeekState = res.ok
        ? { status: 'ready', bookings: res.data }
        : { status: 'error', message: 'No se pudo cargar el calendario en este momento.' }
      setLoaded({ key, state: next })
    })
    return () => {
      active = false
    }
  }, [key, weekStart, weekEnd])
  return loaded?.key === key ? loaded.state : { status: 'loading' }
}

function WeekDayCard({ column }: { column: WeekDayColumn }) {
  return (
    <div className="admin-day-col" data-day={column.date}>
      <h3>{column.label}</h3>
      <ul className="admin-day-list">
        {column.bookings.map((b) => (
          <li key={b.id}>
            {formatMadridTime(b.start)} {b.title}
          </li>
        ))}
      </ul>
    </div>
  )
}

function WeekBody({ weekStart, state }: { weekStart: string; state: WeekState }) {
  if (state.status === 'loading') return <p className="admin-muted">Cargando reservas…</p>
  if (state.status === 'error')
    return (
      <p className="admin-error" role="alert">
        {state.message}
      </p>
    )
  if (state.bookings.length === 0) return <p className="admin-muted">Sin reservas esta semana</p>
  const columns = buildWeekColumns(weekStart, state.bookings)
  return (
    <div className="admin-week-grid">
      {columns.map((column) => (
        <WeekDayCard key={column.date} column={column} />
      ))}
    </div>
  )
}

function WeekNav({
  weekStart,
  weekEnd,
  onShift,
}: {
  weekStart: string
  weekEnd: string
  onShift: (days: number) => void
}) {
  return (
    <div className="admin-week-bar">
      <button type="button" className="admin-btn admin-btn--secondary" onClick={() => onShift(-7)}>
        Semana anterior
      </button>
      <strong>
        {weekStart} — {weekEnd}
      </strong>
      <button type="button" className="admin-btn admin-btn--secondary" onClick={() => onShift(7)}>
        Semana siguiente
      </button>
    </div>
  )
}

export function CalendarTab({ initialWeekStart }: CalendarTabProps) {
  const [weekStart, setWeekStart] = useState(
    () => initialWeekStart ?? getMondayOfWeek(toMadridIsoDate(new Date()))
  )
  const weekEnd = addIsoDays(weekStart, 6)
  const state = useWeekBookings(weekStart, weekEnd)
  const shift = (days: number) => setWeekStart((current) => addIsoDays(current, days))
  return (
    <section aria-label="Calendario semanal">
      <WeekNav weekStart={weekStart} weekEnd={weekEnd} onShift={shift} />
      <WeekBody weekStart={weekStart} state={state} />
    </section>
  )
}
