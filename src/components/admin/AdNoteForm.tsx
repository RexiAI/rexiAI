import { useState, type FormEvent } from 'react'

import {
  AD_OBJECTIVES,
  type AdNote,
  type AdNoteFields,
  type AdObjective,
} from '../../domain/adTypes'

import { AdFieldGroup } from './AdFieldGroup'
import { METRIC_FIELDS, PRIMARY_FIELDS, TEXT_FIELDS } from './adFieldConfigs'
import { formValuesToFields, noteToFormValues, type AdFormValues } from './adFormCodec'

interface AdNoteFormProps {
  initial: AdNote | null
  fieldErrors: Record<string, string>
  submitting: boolean
  onSave: (fields: AdNoteFields) => void
  onCancel: () => void
}

function ObjectiveField({
  value,
  onChange,
}: {
  value: AdObjective
  onChange: (v: AdObjective) => void
}) {
  return (
    <div className="admin-field">
      <label htmlFor="ad-objective">Objetivo</label>
      <select
        id="ad-objective"
        value={value}
        onChange={(e) => onChange(e.target.value as AdObjective)}
      >
        {AD_OBJECTIVES.map((obj) => (
          <option key={obj} value={obj}>
            {obj}
          </option>
        ))}
      </select>
    </div>
  )
}

function FormActions({ submitting, onCancel }: { submitting: boolean; onCancel: () => void }) {
  return (
    <div className="admin-actions">
      <button type="submit" className="admin-btn" disabled={submitting}>
        Guardar
      </button>
      <button type="button" className="admin-btn admin-btn--secondary" onClick={onCancel}>
        Cancelar
      </button>
    </div>
  )
}

export function AdNoteForm({
  initial,
  fieldErrors,
  submitting,
  onSave,
  onCancel,
}: AdNoteFormProps) {
  const [values, setValues] = useState<AdFormValues>(() => noteToFormValues(initial))
  const update = (key: keyof AdFormValues, value: string) =>
    setValues((prev) => ({ ...prev, [key]: value }))
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSave(formValuesToFields(values))
  }
  return (
    <form className="admin-form" onSubmit={handleSubmit} aria-label="Formulario de anuncio Meta">
      <AdFieldGroup
        specs={PRIMARY_FIELDS}
        values={values}
        errors={fieldErrors}
        onChange={update}
        className="admin-form-grid"
      />
      <ObjectiveField value={values.objective} onChange={(v) => update('objective', v)} />
      <AdFieldGroup
        specs={METRIC_FIELDS}
        values={values}
        errors={fieldErrors}
        onChange={update}
        className="admin-form-grid"
      />
      <AdFieldGroup
        specs={TEXT_FIELDS}
        values={values}
        errors={fieldErrors}
        onChange={update}
        className="admin-form"
      />
      <div className="admin-field">
        <label htmlFor="ad-learnings">Aprendizajes</label>
        <textarea
          id="ad-learnings"
          rows={3}
          value={values.learnings}
          onChange={(e) => update('learnings', e.target.value)}
        />
      </div>
      <FormActions submitting={submitting} onCancel={onCancel} />
    </form>
  )
}
