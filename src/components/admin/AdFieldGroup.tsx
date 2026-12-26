import type { FieldSpec } from './adFieldConfigs'
import type { AdFormValues } from './adFormCodec'

interface AdFieldGroupProps {
  specs: readonly FieldSpec[]
  values: AdFormValues
  errors: Record<string, string>
  onChange: (key: keyof AdFormValues, value: string) => void
  className?: string
}

function SpecInput({
  spec,
  value,
  error,
  onChange,
}: {
  spec: FieldSpec
  value: string
  error?: string
  onChange: (value: string) => void
}) {
  return (
    <div className="admin-field">
      <label htmlFor={spec.id}>{spec.label}</label>
      <input
        id={spec.id}
        type={spec.type ?? 'text'}
        min={spec.min}
        placeholder={spec.placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={spec.required}
      />
      {error && <span className="admin-error">{error}</span>}
    </div>
  )
}

export function AdFieldGroup({ specs, values, errors, onChange, className }: AdFieldGroupProps) {
  return (
    <div className={className}>
      {specs.map((spec) => (
        <SpecInput
          key={spec.id}
          spec={spec}
          value={values[spec.key]}
          error={spec.errorKey ? errors[spec.errorKey] : undefined}
          onChange={(val) => onChange(spec.key, val)}
        />
      ))}
    </div>
  )
}
