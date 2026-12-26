export interface AdminBooking {
  id: string
  title: string
  start: string
  end: string
  attendeeName: string
  attendeeEmail: string
  status: string
}

export interface WeekDayColumn {
  date: string
  label: string
  bookings: AdminBooking[]
}

const MADRID_TZ = 'Europe/Madrid'

const DATE_PARTS_FMT = new Intl.DateTimeFormat('en-CA', {
  timeZone: MADRID_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const TIME_FMT = new Intl.DateTimeFormat('es-ES', {
  timeZone: MADRID_TZ,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

const DAY_LABEL_FMT = new Intl.DateTimeFormat('es-ES', {
  timeZone: 'UTC',
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
})

export function toMadridIsoDate(date: Date): string {
  return DATE_PARTS_FMT.format(date)
}

export function addIsoDays(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const utc = new Date(Date.UTC(y, m - 1, d + deltaDays))
  return utc.toISOString().slice(0, 10)
}

/** Return the Monday (`YYYY-MM-DD`) of the ISO week containing `isoDate`. */
export function getMondayOfWeek(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  const offset = dow === 0 ? -6 : 1 - dow
  return addIsoDays(isoDate, offset)
}

export function formatMadridTime(isoTimestamp: string): string {
  return TIME_FMT.format(new Date(isoTimestamp))
}

export function formatDayLabel(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  return DAY_LABEL_FMT.format(new Date(Date.UTC(y, m - 1, d)))
}

export function buildWeekColumns(
  weekStart: string,
  bookings: readonly AdminBooking[]
): WeekDayColumn[] {
  const days = Array.from({ length: 7 }, (_, index) => addIsoDays(weekStart, index))
  const byDate = new Map<string, AdminBooking[]>(days.map((day) => [day, []]))
  for (const booking of bookings) {
    const dayKey = toMadridIsoDate(new Date(booking.start))
    const bucket = byDate.get(dayKey)
    if (bucket) {
      bucket.push(booking)
    }
  }
  return days.map((date) => ({
    date,
    label: formatDayLabel(date),
    bookings: byDate.get(date) ?? [],
  }))
}
