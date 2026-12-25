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

const TEXT_FIELDS: readonly TextFieldConfig[] = [
  { id: 'quiz-nombre', name: 'nombre', label: 'Nombre *', type: 'text', required: true },
  {
    id: 'quiz-empresa',
    name: 'empresa',
    label: 'Empresa (opcional)',
    type: 'text',
    required: false,
  },
  { id: 'quiz-email', name: 'email', label: 'Email corporativo *', type: 'email', required: true },
]

function TextFieldInput({ field, value, onChangeValue }: TextFieldItemProps) {
  return (
    <input
      id={field.id}
      name={field.name}
      type={field.type}
      className="quiz-input"
      value={value}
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

export function QuizContactFields(props: ContactFieldsProps) {
  return (
    <>
      {TEXT_FIELDS.map((field) => (
        <TextFieldItem
          key={field.id}
          field={field}
          value={props.values[field.name]}
          error={field.name === 'empresa' ? undefined : props.errors[field.name]}
          onChangeValue={(val) => props.onChange({ [field.name]: val })}
        />
      ))}
      <PhoneField {...props} />
      <RolField {...props} />
    </>
  )
}
