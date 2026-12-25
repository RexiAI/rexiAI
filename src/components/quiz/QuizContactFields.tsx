import { PhoneField, type ContactFieldsProps } from './QuizPhoneField'
import { RolField } from './QuizRolField'

function FieldError({ message }: { message?: string }) {
  return message ? <p className="quiz-field__error" role="alert">{message}</p> : null
}

interface TextInputFieldProps {
  id: string
  name: string
  label: string
  type?: 'text' | 'email'
  value: string
  required?: boolean
  error?: string
  onChangeValue: (val: string) => void
}

function TextInputField(props: TextInputFieldProps) {
  return (
    <div className="quiz-field">
      <label htmlFor={props.id} className="quiz-field__label">{props.label}</label>
      <input
        id={props.id}
        name={props.name}
        type={props.type ?? 'text'}
        className="quiz-input"
        value={props.value}
        onChange={(e) => props.onChangeValue(e.target.value)}
        required={props.required}
      />
      <FieldError message={props.error} />
    </div>
  )
}

export function QuizContactFields(props: ContactFieldsProps) {
  const { values, errors, onChange } = props
  return (
    <>
      <TextInputField id="quiz-nombre" name="nombre" label="Nombre *" value={values.nombre} error={errors.nombre} required onChangeValue={(nombre) => onChange({ nombre })} />
      <TextInputField id="quiz-empresa" name="empresa" label="Empresa (opcional)" value={values.empresa} onChangeValue={(empresa) => onChange({ empresa })} />
      <TextInputField id="quiz-email" name="email" type="email" label="Email corporativo *" value={values.email} error={errors.email} required onChangeValue={(email) => onChange({ email })} />
      <PhoneField {...props} />
      <RolField {...props} />
    </>
  )
}
