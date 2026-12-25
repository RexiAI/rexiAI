import { ROL_OPTIONS, type RolValue } from '../../domain/quizQuestions'

import type { ContactFieldsProps } from './QuizPhoneField'

function RolSelect({
  value,
  onChange,
}: {
  value: RolValue | ''
  onChange: (rol: RolValue | '') => void
}) {
  return (
    <select
      id="quiz-rol"
      name="rol"
      className="quiz-select"
      value={value}
      onChange={(e) => onChange(e.target.value as RolValue | '')}
      required
    >
      <option value="">Selecciona una opción</option>
      {ROL_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  )
}

export function RolField({ values, errors, onChange }: ContactFieldsProps) {
  return (
    <div className="quiz-field">
      <label htmlFor="quiz-rol" className="quiz-field__label">
        ¿Quién toma la decisión sobre seguridad y automatización? *
      </label>
      <RolSelect value={values.rol} onChange={(rol) => onChange({ rol })} />
      {errors.rol && (
        <p className="quiz-field__error" role="alert">
          {errors.rol}
        </p>
      )}
    </div>
  )
}
