import { getRolOptions, type RolValue } from '../../domain/quizQuestions'
import { useI18n } from '../../i18n/I18nContext'
import { QUIZ_COPY } from '../../i18n/quizCopy'

import type { ContactFieldsProps } from './QuizPhoneField'

interface RolSelectProps {
  value: RolValue | ''
  placeholder: string
  invalid: boolean
  options: ReturnType<typeof getRolOptions>
  onChange: (rol: RolValue | '') => void
}

function RolSelect({ value, placeholder, invalid, options, onChange }: RolSelectProps) {
  return (
    <select
      id="quiz-rol"
      name="rol"
      className="quiz-select"
      value={value}
      aria-invalid={invalid || undefined}
      onChange={(e) => onChange(e.target.value as RolValue | '')}
      required
    >
      <option value="">{placeholder}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  )
}

function RolError({ message }: { message?: string }) {
  if (!message) {
    return null
  }
  return (
    <p className="quiz-field__error" role="alert">
      {message}
    </p>
  )
}

export function RolField({ values, errors, onChange }: ContactFieldsProps) {
  const { locale } = useI18n()
  const copy = QUIZ_COPY[locale]
  return (
    <div className="quiz-field">
      <label htmlFor="quiz-rol" className="quiz-field__label">
        {copy.rolLabel}
      </label>
      <RolSelect
        value={values.rol}
        placeholder={copy.rolPlaceholder}
        invalid={Boolean(errors.rol)}
        options={getRolOptions(locale)}
        onChange={(rol) => onChange({ rol })}
      />
      <RolError message={errors.rol} />
    </div>
  )
}
