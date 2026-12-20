export interface SelectOption {
  readonly value: string
  readonly label: string
}

export function SelectField({
  fieldId,
  value,
  onChange,
  error,
  label,
  placeholder,
  options,
}: {
  fieldId: string
  value: string
  onChange: (value: string) => void
  error?: string
  label: string
  placeholder: string
  options: readonly SelectOption[]
}) {
  const errId = `err-${fieldId}`
  const selectClass = `booking-input booking-select${error ? ' booking-input--error' : ''}`
  return (
    <>
      <label className="booking-label" htmlFor={`booking-${fieldId}`}>
        {label}
      </label>
      <select
        id={`booking-${fieldId}`}
        name={fieldId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errId : undefined}
        className={selectClass}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error ? (
        <p id={errId} className="field-error">
          {error}
        </p>
      ) : null}
    </>
  )
}
