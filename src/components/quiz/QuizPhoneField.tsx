import {
  PHONE_PREFIXES,
  type ContactFormErrors,
  type ContactFormValues,
} from '../../domain/quizValidation'

export interface ContactFieldsProps {
  values: ContactFormValues
  errors: ContactFormErrors
  requiresPhone: boolean
  onChange: (patch: Partial<ContactFormValues>) => void
}

function PhonePrefixSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <select
      aria-label="Prefijo internacional"
      className="quiz-select quiz-phone-row__prefix"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {PHONE_PREFIXES.map((item) => (
        <option key={item.code} value={item.code}>
          {item.label}
        </option>
      ))}
    </select>
  )
}

function PhoneNumberInput({
  value,
  required,
  onChange,
}: {
  value: string
  required: boolean
  onChange: (v: string) => void
}) {
  return (
    <input
      id="quiz-telefono"
      name="telefono"
      type="tel"
      className="quiz-input quiz-phone-row__number"
      value={value}
      placeholder="600 123 456"
      onChange={(e) => onChange(e.target.value)}
      required={required}
    />
  )
}

function PhoneInputsRow({ values, requiresPhone, onChange }: ContactFieldsProps) {
  return (
    <div className="quiz-phone-row">
      <PhonePrefixSelect
        value={values.phonePrefix}
        onChange={(phonePrefix) => onChange({ phonePrefix })}
      />
      <PhoneNumberInput
        value={values.phoneNumber}
        required={requiresPhone}
        onChange={(phoneNumber) => onChange({ phoneNumber })}
      />
    </div>
  )
}

export function PhoneField(props: ContactFieldsProps) {
  const { errors, requiresPhone } = props
  return (
    <div className="quiz-field">
      <label htmlFor="quiz-telefono" className="quiz-field__label">
        {requiresPhone ? 'Teléfono *' : 'Teléfono (opcional)'}
      </label>
      <PhoneInputsRow {...props} />
      {errors.telefono && (
        <p className="quiz-field__error" role="alert">
          {errors.telefono}
        </p>
      )}
    </div>
  )
}
