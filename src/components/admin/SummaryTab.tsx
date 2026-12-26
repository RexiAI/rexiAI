import { formatCents, formatMetricCents, formatMonth, formatPercent } from '../../domain/adFormat'
import { summarizeByMonth, type MonthlySummaryRow } from '../../domain/adSummary'
import type { AdNote } from '../../domain/adTypes'

interface SummaryTabProps {
  notes: readonly AdNote[]
  loading?: boolean
  error?: string | null
}

function SummaryRow({ row }: { row: MonthlySummaryRow }) {
  return (
    <tr>
      <td>{formatMonth(row.month)}</td>
      <td>{formatCents(row.spend_cents)}</td>
      <td>{row.impressions}</td>
      <td>{row.clicks}</td>
      <td>{row.leads}</td>
      <td>{formatPercent(row.metrics.ctr)}</td>
      <td>{formatMetricCents(row.metrics.cpcCents)}</td>
      <td>{formatMetricCents(row.metrics.cpmCents)}</td>
      <td>{formatMetricCents(row.metrics.cplCents)}</td>
    </tr>
  )
}

const SUMMARY_HEADERS = [
  'Mes',
  'Gasto',
  'Impresiones',
  'Clics',
  'Leads',
  'CTR',
  'CPC',
  'CPM',
  'CPL',
]

function SummaryTable({ rows }: { rows: readonly MonthlySummaryRow[] }) {
  return (
    <table className="admin-table">
      <thead>
        <tr>
          {SUMMARY_HEADERS.map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <SummaryRow key={row.month} row={row} />
        ))}
      </tbody>
    </table>
  )
}

export function SummaryTab({ notes, loading = false, error = null }: SummaryTabProps) {
  if (loading) return <p className="admin-muted">Cargando resumen…</p>
  if (error)
    return (
      <p className="admin-error" role="alert">
        {error}
      </p>
    )
  const rows = summarizeByMonth(notes)
  if (rows.length === 0) {
    return <p className="admin-muted">Aún no hay datos para mostrar el resumen mensual.</p>
  }
  return <SummaryTable rows={rows} />
}
