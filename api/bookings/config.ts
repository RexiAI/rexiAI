import { loadAvailabilityConfig } from '../../src/domain/availability.js'
import { errorText } from '../_lib/errorText.js'
import type { ApiResponse } from '../_lib/httpTypes.js'

export function loadConfig() {
  return loadAvailabilityConfig()
}

export function loadConfigOrError(res: ApiResponse) {
  try {
    return loadConfig()
  } catch (e) {
    console.error(`[bookings-config] config load failed: ${errorText(e)}`)
    res.status(500).json({
      error: { code: 'CONFIG_ERROR', message: 'Availability is temporarily unavailable' },
    })
    return null
  }
}
