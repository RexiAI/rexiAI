import { applyBookingEventIn, getEventWithJobsIn, insertInboxIn } from './memoryInbox.js'
import { claimBatchIn, markDeadLetterIn, markFailedIn, markSentIn } from './memoryOutbox.js'
import { cleanupPublishedIn, releaseExpiredLeasesIn } from './memoryRecovery.js'
import { newMemoryState } from './memoryState.js'
import type {
  BookingApplyResult,
  BookingEventRecord,
  ClaimBatchInput,
  ClaimResult,
  DeliveryStore,
  EventWithJobs,
  ExpiryPolicy,
  InsertInboxResult,
  MarkFailedInput,
  ReleaseResult,
} from './store.js'
import type {
  BookingStateRow,
  BookingTransitionRow,
  InboxEventInput,
  NewOutboxJob,
  OutboxJobRow,
} from './types.js'

export interface MemoryStoreOptions {
  onAfterInboxInsert?: () => void
}

export function createMemoryDeliveryStore(options: MemoryStoreOptions = {}): DeliveryStore {
  const state = newMemoryState()
  return {
    insertInboxWithJobs(event: InboxEventInput, jobs: NewOutboxJob[]): Promise<InsertInboxResult> {
      return insertInboxIn(state, event, {
        jobs,
        onAfterInboxInsert: options.onAfterInboxInsert,
      })
    },
    claimBatch(input: ClaimBatchInput): Promise<ClaimResult> {
      return claimBatchIn(state, input)
    },
    markSent(jobId: string, now: Date): Promise<void> {
      return markSentIn(state, jobId, now)
    },
    markFailed(input: MarkFailedInput): Promise<OutboxJobRow | null> {
      return markFailedIn(state, input)
    },
    markDeadLetter(jobId: string, now: Date, errorCode: string): Promise<boolean> {
      return markDeadLetterIn(state, { jobId, now, errorCode })
    },
    getEventWithJobs(eventId: string): Promise<EventWithJobs | null> {
      return getEventWithJobsIn(state, eventId)
    },
    getBookingState(bookingUid: string): Promise<BookingStateRow | null> {
      const row = state.bookings.get(bookingUid)
      return Promise.resolve(row === undefined ? null : { ...row })
    },
    listBookingTransitions(bookingUid: string): Promise<BookingTransitionRow[]> {
      const rows = state.transitions
        .filter((row) => row.bookingUid === bookingUid)
        .map((row) => ({ ...row }))
      return Promise.resolve(rows)
    },
    applyBookingEvent(event: BookingEventRecord): Promise<BookingApplyResult> {
      return applyBookingEventIn(state, event)
    },
    releaseExpiredLeases(now: Date, policy: ExpiryPolicy): Promise<ReleaseResult> {
      return releaseExpiredLeasesIn(state, now, policy)
    },
    cleanupPublished(now: Date): Promise<number> {
      return cleanupPublishedIn(state, now)
    },
  }
}
