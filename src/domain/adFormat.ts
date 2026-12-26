// Currency and percent display for ad notes. Money stays in integer cents;
// formatting uses es-ES EUR with exactly two decimals and never rounds to
// whole euros (AC-031-55). A null metric renders as an em dash (AC-031-50).
const EUR_FORMAT = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const DECIMAL_FORMAT = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export const EM_DASH = '—'

export function formatCents(cents: number): string {
  return EUR_FORMAT.format(cents / 100)
}

export function formatMetricCents(cents: number | null): string {
  if (cents === null) {
    return EM_DASH
  }
  return formatCents(cents)
}

export function formatPercent(percent: number | null): string {
  if (percent === null) {
    return EM_DASH
  }
  return `${DECIMAL_FORMAT.format(percent)} %`
}

/** `YYYY-MM` → Spanish long month + year (e.g. "enero de 2027"). */
export function formatMonth(monthKey: string): string {
  const [year, month] = monthKey.split('-')
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, 1))
  return new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}
