import { useState } from 'react'

import type { AdNote, AdNoteFields } from '../../domain/adTypes'

import { createAdminAd, deleteAdminAd, updateAdminAd } from './adminApi'

export interface AdsCrudState {
  editing: AdNote | 'new' | null
  confirmDeleteId: string | null
  fieldErrors: Record<string, string>
  actionError: string | null
  submitting: boolean
  setEditing: (next: AdNote | 'new' | null) => void
  setConfirmDeleteId: (id: string | null) => void
  save: (fields: AdNoteFields) => Promise<void>
  confirmDelete: (id: string) => Promise<void>
  cancelEdit: () => void
}

async function persistAd(editing: AdNote | 'new' | null, fields: AdNoteFields) {
  if (editing && editing !== 'new') {
    return updateAdminAd(editing.id, fields)
  }
  return createAdminAd(fields)
}

export function useAdsCrud(onChanged: () => void): AdsCrudState {
  const [editing, setEditing] = useState<AdNote | 'new' | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [actionError, setActionError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function save(fields: AdNoteFields) {
    setSubmitting(true)
    setFieldErrors({})
    setActionError(null)
    const result = await persistAd(editing, fields)
    setSubmitting(false)
    if (!result.ok) {
      setFieldErrors(result.fields ?? {})
      setActionError('No se pudo guardar la nota.')
      return
    }
    setEditing(null)
    onChanged()
  }

  async function confirmDelete(id: string) {
    setSubmitting(true)
    const result = await deleteAdminAd(id)
    setSubmitting(false)
    setConfirmDeleteId(null)
    if (!result.ok) {
      setActionError('No se pudo eliminar la nota.')
      return
    }
    onChanged()
  }

  const cancelEdit = () => {
    setEditing(null)
    setFieldErrors({})
  }

  return {
    editing,
    confirmDeleteId,
    fieldErrors,
    actionError,
    submitting,
    setEditing,
    setConfirmDeleteId,
    save,
    confirmDelete,
    cancelEdit,
  }
}
