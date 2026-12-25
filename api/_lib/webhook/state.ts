export const emailSentForBooking = new Set<string>()

// Cheap first-level short-circuit for retries that land on the same warm
// lambda. It is NOT authoritative: Vercel gives every cold start and every
// concurrent invocation a fresh process, so the durable marker in Stripe
// customer metadata (webhookDedup) is what actually prevents duplicates.
export const processedEventIds = new Set<string>()

export function _resetEmailSent() {
  emailSentForBooking.clear()
  processedEventIds.clear()
}
