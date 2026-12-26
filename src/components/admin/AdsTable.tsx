import { formatCents, formatMetricCents, formatPercent } from '../../domain/adFormat'
import { computeMetrics } from '../../domain/adMetrics'
import type { AdNote } from '../../domain/adTypes'

export interface AdsTableProps {
  notes: readonly AdNote[]
  confirmDeleteId: string | null
  submitting: boolean
  onEdit: (note: AdNote) => void
  onRequestDelete: (id: string) => void
  onCancelDelete: () => void
  onConfirmDelete: (id: string) => void
}

const HEADERS = ['Campaña', 'Fechas', 'Gasto', 'CTR', 'CPC', 'CPM', 'CPL', 'Acciones']

function ActionBtn({
  label,
  variant,
  onClick,
  disabled,
}: {
  label: string
  variant: 'danger' | 'secondary'
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      className={`admin-btn admin-btn--${variant}`}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  )
}

function ConfirmDeleteButtons({ id, table }: { id: string; table: AdsTableProps }) {
  return (
    <>
      <ActionBtn
        label="Confirmar"
        variant="danger"
        onClick={() => table.onConfirmDelete(id)}
        disabled={table.submitting}
      />
      <ActionBtn label="Cancelar" variant="secondary" onClick={table.onCancelDelete} />
    </>
  )
}

function DeleteCell({ id, table }: { id: string; table: AdsTableProps }) {
  if (table.confirmDeleteId === id) {
    return <ConfirmDeleteButtons id={id} table={table} />
  }
  return <ActionBtn label="Eliminar" variant="danger" onClick={() => table.onRequestDelete(id)} />
}

function AdMetricsCells({ note }: { note: AdNote }) {
  const metrics = computeMetrics(note)
  const dates = note.end_date ? `${note.start_date} – ${note.end_date}` : note.start_date
  return (
    <>
      <td>{dates}</td>
      <td>{formatCents(note.spend_cents)}</td>
      <td>{formatPercent(metrics.ctr)}</td>
      <td>{formatMetricCents(metrics.cpcCents)}</td>
      <td>{formatMetricCents(metrics.cpmCents)}</td>
      <td>{formatMetricCents(metrics.cplCents)}</td>
    </>
  )
}

function AdTableRow({ note, table }: { note: AdNote; table: AdsTableProps }) {
  return (
    <tr>
      <td>
        <button
          type="button"
          className="admin-btn admin-btn--secondary"
          onClick={() => table.onEdit(note)}
        >
          {note.campaign_name}
        </button>
      </td>
      <AdMetricsCells note={note} />
      <td className="admin-actions">
        <DeleteCell id={note.id} table={table} />
      </td>
    </tr>
  )
}

export function AdsTable(props: AdsTableProps) {
  return (
    <table className="admin-table">
      <thead>
        <tr>
          {HEADERS.map((heading) => (
            <th key={heading}>{heading}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {props.notes.map((note) => (
          <AdTableRow key={note.id} note={note} table={props} />
        ))}
      </tbody>
    </table>
  )
}
