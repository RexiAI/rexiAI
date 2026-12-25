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
    <select aria-label="Prefijo internacional" className="quiz-select quiz-phone-row__prefix" value={value} onChange={(e) => onChange(e.target.value)}>
      {PHONE_PREFIXES.map((item) => (
        <option key={item.code} value={item.code}>{item.label}</option>
      ))}
    </select>
  )
}

export function PhoneField({ values, errors, requiresPhone, onChange }: ContactFieldsProps) {
  return (
    <div className="quiz-field">
      <label htmlFor="quiz-telefono" className="quiz-field__label">
        {requiresPhone ? 'Teléfono *' : 'Teléfono (opcional)'}
      </label>
      <div className="quiz-phone-row">
        <PhonePrefixSelect value={values.phonePrefix} onChange={(phonePrefix) => onChange({ phonePrefix })} />
        <input id="quiz-telefono" name="telefono" type="tel" className="quiz-input quiz-phone-row__number" value={values.phoneNumber} placeholder="600 123 456" onChange={(e) => onChange({ phoneNumber: e.target.value })} required={requiresPhone} />
      </div>
      {errors.telefono && <p className="quiz-field__error" role="alert">{errors.telefono}</p>}
    </div>
  )
}
