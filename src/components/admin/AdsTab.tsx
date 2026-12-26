import type { AdNote } from '../../domain/adTypes'

import { AdNoteForm } from './AdNoteForm'
import { AdsTable } from './AdsTable'
import { useAdsCrud, type AdsCrudState } from './useAdsCrud'

interface AdsTabProps {
  notes: readonly AdNote[]
  loading?: boolean
  error?: string | null
  onChanged: () => void
}

const EMPTY_COPY =
  'Aún no hay anuncios. Cuando lances tu primera campaña en Meta Ads Manager, copia aquí sus cifras.'

function sortNewestFirst(notes: readonly AdNote[]): AdNote[] {
  return [...notes].sort((a, b) => b.start_date.localeCompare(a.start_date))
}

function AdsBody({ notes, crud }: { notes: readonly AdNote[]; crud: AdsCrudState }) {
  const ordered = sortNewestFirst(notes)
  if (ordered.length === 0) return <p className="admin-muted">{EMPTY_COPY}</p>
  return (
    <AdsTable
      notes={ordered}
      confirmDeleteId={crud.confirmDeleteId}
      submitting={crud.submitting}
      onEdit={crud.setEditing}
      onRequestDelete={crud.setConfirmDeleteId}
      onCancelDelete={() => crud.setConfirmDeleteId(null)}
      onConfirmDelete={(id) => void crud.confirmDelete(id)}
    />
  )
}

function AdsListSection({ notes, crud }: { notes: readonly AdNote[]; crud: AdsCrudState }) {
  return (
    <section aria-label="Anuncios Meta">
      <div className="admin-week-bar">
        <button type="button" className="admin-btn" onClick={() => crud.setEditing('new')}>
          Nueva nota
        </button>
      </div>
      {crud.actionError && (
        <p className="admin-error" role="alert">
          {crud.actionError}
        </p>
      )}
      <AdsBody notes={notes} crud={crud} />
    </section>
  )
}

function AdsEditor({ crud }: { crud: AdsCrudState }) {
  const initial = crud.editing === 'new' ? null : crud.editing
  return (
    <AdNoteForm
      initial={initial}
      fieldErrors={crud.fieldErrors}
      submitting={crud.submitting}
      onSave={(fields) => void crud.save(fields)}
      onCancel={crud.cancelEdit}
    />
  )
}

export function AdsTab({ notes, loading = false, error = null, onChanged }: AdsTabProps) {
  const crud = useAdsCrud(onChanged)
  if (loading) return <p className="admin-muted">Cargando anuncios…</p>
  if (error)
    return (
      <p className="admin-error" role="alert">
        {error}
      </p>
    )
  if (crud.editing !== null) return <AdsEditor crud={crud} />
  return <AdsListSection notes={notes} crud={crud} />
}
