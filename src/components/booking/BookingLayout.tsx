import {
  COMPANY_SIZES,
  ENVIRONMENT_OPTIONS,
  NOTES_MAX_LENGTH,
  PRIMARY_NEEDS,
} from '../../domain/qualification'
import type { Dictionary } from '../../i18n/dictionary'

import { BookingConfirmation } from './BookingConfirmation'
import { DateField } from './fields/DateField'
import { DurationField } from './fields/DurationField'
import { SelectField, type SelectOption } from './fields/SelectField'
import { SlotField } from './fields/SlotField'
import { TextareaField } from './fields/TextareaField'
import { TextField } from './fields/TextField'

function toOptions<T extends string>(
  values: readonly T[],
  labels: Record<T, string>
): SelectOption[] {
  return values.map((value) => ({ value, label: labels[value] }))
}
import type { BookingFields } from './hooks/useBookingFields'

/**
 * Submit-button label, billing-aware (spec 003 Ask A). While the POST is in
 * flight a billing-enabled booking really is being redirected to Stripe, but
 * with billing disabled no redirect ever happens — the direct POST *is* the
 * booking — so the in-flight copy confirms the send and never names a payment
 * provider (15-design Task 4). Since spec 019 the idle free label is its own key
 * (`form.submitFree`: "Book the free hour"), not a "free" variant of the paid
 * one. The enabled keys/values are unchanged.
 */
function submitButtonLabel(
  dict: Dictionary,
  billingEnabled: boolean,
  submitting: boolean,
  ready: boolean
): string {
  if (!ready) return dict.booking.form.pending
  if (submitting) {
    return billingEnabled ? dict.booking.form.submitting : dict.booking.form.submittingDirect
  }
  return billingEnabled ? dict.booking.form.submit : dict.booking.form.submitFree
}

function moneyLine(dict: Dictionary, ready: boolean, billingEnabled: boolean): string {
  if (!ready) return dict.booking.pending
  return billingEnabled ? dict.booking.priceLine : dict.booking.freeNote
}

function showsDuration(ready: boolean, billingEnabled: boolean): boolean {
  return ready && billingEnabled
}

function submitDisabled(submitting: boolean, ready: boolean): boolean {
  return submitting || !ready
}

export function BookingLayout({
  dict,
  billingEnabled,
  ready,
  fields,
  slots,
  loading,
  handleSubmit,
}: {
  dict: Dictionary
  billingEnabled: boolean
  ready: boolean
  fields: BookingFields
  slots: string[]
  loading: boolean
  handleSubmit: (e: React.FormEvent) => void
}) {
  // Confirmation is terminal for the session: it replaces the pricing block
  // and the form inside the unchanged card chrome (15-design §Layout).
  if (fields.confirmation) {
    return (
      <div className="booking-card">
        <BookingConfirmation dict={dict} confirmation={fields.confirmation} />
      </div>
    )
  }

  return (
    <div className="booking-card" aria-busy={!ready}>
      {/* One money statement per mode (spec 019 Task 7): the free card states
          that nothing is charged, the paid card states the ladder — never both,
          and nothing is struck through. Until /api/config settles, neither is
          shown: the fail-safe paid default must not flash a paid offer on a
          free-mode page. */}
      <p className="booking-pricing">{moneyLine(dict, ready, billingEnabled)}</p>
      <form onSubmit={handleSubmit} noValidate>
        <DateField date={fields.date} setDate={fields.setDate} error={fields.errors['date']} />
        <SlotField
          slots={slots}
          loading={loading}
          date={fields.date}
          selectedSlot={fields.selectedSlot}
          setSelectedSlot={fields.setSelectedSlot}
          error={fields.errors['slot']}
          conflictError={fields.conflictError}
        />
        {/* Free mode books the first hour only, so the 1h/2h/3h/4h selector is
            not rendered at all — an empty fieldset or a display:none control
            would still reach the accessibility tree. `hours` stays 1 in the
            request (useBookingFields' default), so the API contract is
            unchanged. */}
        {showsDuration(ready, billingEnabled) && (
          <DurationField hours={fields.hours} setHours={fields.setHours} />
        )}
        <TextField
          fieldId="email"
          value={fields.email}
          onChange={fields.setEmail}
          error={fields.errors['email']}
          input={{ type: 'email' }}
          copy={{ label: dict.booking.form.emailLabel, helper: dict.booking.form.emailHelper }}
        />
        <TextField
          fieldId="name"
          value={fields.name}
          onChange={fields.setName}
          error={fields.errors['name']}
          input={{ type: 'text', autoComplete: 'name' }}
          copy={{ label: dict.booking.form.nameLabel, helper: dict.booking.form.nameHelper }}
        />
        <TextField
          fieldId="company"
          value={fields.company}
          onChange={fields.setCompany}
          error={fields.errors['company']}
          input={{
            type: 'text',
            autoComplete: 'organization',
            placeholder: dict.booking.form.companyPlaceholder,
          }}
          copy={{
            label: dict.booking.form.companyLabel,
            helper: dict.booking.form.companyHelper,
          }}
        />
        <SelectField
          fieldId="companySize"
          value={fields.companySize}
          onChange={fields.setCompanySize}
          error={fields.errors['companySize']}
          label={dict.booking.form.companySizeLabel}
          placeholder={dict.booking.form.companySizePlaceholder}
          options={toOptions(COMPANY_SIZES, dict.booking.form.companySizeOptions)}
        />
        <SelectField
          fieldId="environment"
          value={fields.environment}
          onChange={fields.setEnvironment}
          error={fields.errors['environment']}
          label={dict.booking.form.environmentLabel}
          placeholder={dict.booking.form.environmentPlaceholder}
          options={toOptions(ENVIRONMENT_OPTIONS, dict.booking.form.environmentOptions)}
        />
        <SelectField
          fieldId="primaryNeed"
          value={fields.primaryNeed}
          onChange={fields.setPrimaryNeed}
          error={fields.errors['primaryNeed']}
          label={dict.booking.form.primaryNeedLabel}
          placeholder={dict.booking.form.primaryNeedPlaceholder}
          options={toOptions(PRIMARY_NEEDS, dict.booking.form.primaryNeedOptions)}
        />
        <TextareaField
          fieldId="notes"
          value={fields.notes}
          onChange={fields.setNotes}
          error={fields.errors['notes']}
          label={dict.booking.form.notesLabel}
          placeholder={dict.booking.form.notesPlaceholder}
          maxLength={NOTES_MAX_LENGTH}
        />
        <button
          type="submit"
          disabled={submitDisabled(fields.submitting, ready)}
          className="booking-submit"
        >
          {submitButtonLabel(dict, billingEnabled, fields.submitting, ready)}
        </button>
      </form>
    </div>
  )
}
