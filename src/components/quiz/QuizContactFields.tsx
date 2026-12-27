import { useI18n } from '../../i18n/I18nContext'
import { QUIZ_COPY, type QuizCopy } from '../../i18n/quizCopy'

import { PhoneField, type ContactFieldsProps } from './QuizPhoneField'
import { RolField } from './QuizRolField'

interface TextFieldConfig {
  id: string
  name: 'nombre' | 'empresa' | 'email'
  label: string
  type: 'text' | 'email'
  required: boolean
}

interface TextFieldItemProps {
  field: TextFieldConfig
  value: string
  error?: string
  onChangeValue: (val: string) => void
}

function buildTextFields(copy: QuizCopy): readonly TextFieldConfig[] {
  return [
    { id: 'quiz-nombre', name: 'nombre', label: copy.nameLabel, type: 'text', required: true },
    {
      id: 'quiz-empresa',
      name: 'empresa',
      label: copy.companyLabel,
      type: 'text',
      required: false,
    },
    { id: 'quiz-email', name: 'email', label: copy.emailLabel, type: 'email', required: true },
  ]
}

function TextFieldInput({ field, value, error, onChangeValue }: TextFieldItemProps) {
  return (
    <input
      id={field.id}
      name={field.name}
      type={field.type}
      className="quiz-input"
      value={value}
      aria-invalid={Boolean(error) || undefined}
      onChange={(e) => onChangeValue(e.target.value)}
      required={field.required}
    />
  )
}

function TextFieldItem(itemProps: TextFieldItemProps) {
  const { field, error } = itemProps
  return (
    <div className="quiz-field">
      <label htmlFor={field.id} className="quiz-field__label">
        {field.label}
      </label>
      <TextFieldInput {...itemProps} />
      {error && (
        <p className="quiz-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

function renderTextField(field: TextFieldConfig, props: ContactFieldsProps) {
  return (
    <TextFieldItem
      key={field.id}
      field={field}
      value={props.values[field.name]}
      error={field.name === 'empresa' ? undefined : props.errors[field.name]}
      onChangeValue={(val) => props.onChange({ [field.name]: val })}
    />
  )
}

export function QuizContactFields(props: ContactFieldsProps) {
  const { locale } = useI18n()
  const fields = buildTextFields(QUIZ_COPY[locale])
  return (
    <>
      {fields.map((field) => renderTextField(field, props))}
      <PhoneField {...props} />
      <RolField {...props} />
    </>
  )
}
