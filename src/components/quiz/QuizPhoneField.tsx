import {
  PHONE_PREFIXES,
  type ContactFormErrors,
  type ContactFormValues,
} from '../../domain/quizValidation'
import { useI18n } from '../../i18n/I18nContext'
import { QUIZ_COPY } from '../../i18n/quizCopy'

export interface ContactFieldsProps {
  values: ContactFormValues
  errors: ContactFormErrors
  requiresPhone: boolean
  onChange: (patch: Partial<ContactFormValues>) => void
}

function PhonePrefixSelect({
  ariaLabel,
  value,
  onChange,
}: {
  ariaLabel: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <select
      aria-label={ariaLabel}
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
  invalid,
  onChange,
}: {
  value: string
  required: boolean
  invalid: boolean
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
      aria-invalid={invalid || undefined}
      onChange={(e) => onChange(e.target.value)}
      required={required}
    />
  )
}

function PhoneInputsRow({
  ariaLabel,
  values,
  errors,
  requiresPhone,
  onChange,
}: ContactFieldsProps & { ariaLabel: string }) {
  return (
    <div className="quiz-phone-row">
      <PhonePrefixSelect
        ariaLabel={ariaLabel}
        value={values.phonePrefix}
        onChange={(phonePrefix) => onChange({ phonePrefix })}
      />
      <PhoneNumberInput
        value={values.phoneNumber}
        required={requiresPhone}
        invalid={Boolean(errors.telefono)}
        onChange={(phoneNumber) => onChange({ phoneNumber })}
      />
    </div>
  )
}

export function PhoneField(props: ContactFieldsProps) {
  const { locale } = useI18n()
  const copy = QUIZ_COPY[locale]
  const { errors, requiresPhone } = props

  return (
    <div className="quiz-field">
      <label htmlFor="quiz-telefono" className="quiz-field__label">
        {requiresPhone ? copy.phoneRequiredLabel : copy.phoneOptionalLabel}
      </label>
      <PhoneInputsRow {...props} ariaLabel={copy.phonePrefixAria} />
      {errors.telefono && (
        <p className="quiz-field__error" role="alert">
          {errors.telefono}
        </p>
      )}
    </div>
  )
}
