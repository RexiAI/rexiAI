export function TextareaField({
  fieldId,
  value,
  onChange,
  error,
  label,
  placeholder,
  maxLength,
}: {
  fieldId: string
  value: string
  onChange: (value: string) => void
  error?: string
  label: string
  placeholder: string
  maxLength: number
}) {
  const errId = `err-${fieldId}`
  const areaClass = `booking-input booking-input--last booking-textarea${
    error ? ' booking-input--error' : ''
  }`
  return (
    <>
      <label className="booking-label" htmlFor={`booking-${fieldId}`}>
        {label}
      </label>
      <textarea
        id={`booking-${fieldId}`}
        name={fieldId}
        rows={2}
        maxLength={maxLength}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errId : undefined}
        className={areaClass}
      />
      {error ? (
        <p id={errId} className="field-error">
          {error}
        </p>
      ) : null}
    </>
  )
}
