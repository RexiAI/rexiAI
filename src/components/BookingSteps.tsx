import { useSiteConfig } from '../hooks/useSiteConfig'
import { useI18n } from '../i18n/I18nContext'

function BookingQualification({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="booking-qualification">
      <p className="booking-qualification__title">{title}</p>
      <ul className="booking-qualification__list">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className="booking-steps">
      {steps.map((step, i) => (
        <li key={i} className="booking-steps__item">
          {step}
        </li>
      ))}
    </ol>
  )
}

export function BookingSteps() {
  const { booking } = useI18n().dict
  const { billingEnabled } = useSiteConfig()
  const narrative = billingEnabled ? booking.narrativePaid : booking.narrativeFree
  const steps = billingEnabled ? booking.stepsPaid : booking.stepsFree
  return (
    <>
      <p className="booking__narrative">{narrative}</p>
      <StepList steps={steps} />
      <BookingQualification title={booking.qualificationTitle} items={booking.qualificationItems} />
    </>
  )
}
