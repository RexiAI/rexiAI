# Task 1: Meta Pixel, attribution persistence & tracking helpers

## AC-030-01 — Meta Pixel loads only after explicit RGPD/LSSI marketing consent
Given the application entry file `index.html`
When its HTML markup is inspected
Then it does not unconditionally load `fbevents.js` or a `<noscript>` Facebook tracking pixel
And when marketing consent is not granted (`null` or `'rejected'`), `loadMetaPixel` does not inject the script or call `fbq`
And when marketing consent is explicitly `'accepted'`, `loadMetaPixel` injects `fbevents.js`, initializes Meta Pixel ID `1896251891405618`, and tracks `PageView`

## AC-030-02 — Attribution captured from URL and persisted in localStorage
Given a visitor lands on `/quiz?utm_source=meta&utm_medium=cpc&utm_campaign=dlp_q1&utm_content=ad1&utm_term=m365&fbclid=abc123`
When `captureAttribution` runs
Then `localStorage.diag_attrib` stores `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid`, `landing_url`, and `query_params`

## AC-030-03 — Existing attribution preserved across internal navigation without query params
Given `localStorage.diag_attrib` already contains `utm_source: "meta"` and `fbclid: "abc123"`
When `captureAttribution` runs on `/resultado` with no query parameters
Then `localStorage.diag_attrib` retains `utm_source: "meta"` and `fbclid: "abc123"`

## AC-030-04 — Meta cookies extraction with fbclid fallback for fbc
Given `document.cookie` contains `_fbp=fb.1.1700000000.999` and no `_fbc`
And stored attribution has `fbclid: "click_xyz"`
When `readMetaCookies` is called
Then it returns `fbp: "fb.1.1700000000.999"` and an `fbc` value ending in `.click_xyz`

## AC-030-05 — Front-end Meta events fire expected names and never fire server-only CAPI events
Given a mock `fbq` function
When `trackInitiateCheckout(fbq)` and `trackViewCalendar(fbq, 24000)` are called
Then `fbq` receives `('track', 'InitiateCheckout', { content_name: 'Diagnostico RexiAI' })`
And `fbq` receives `('trackCustom', 'VeCalendario', { content_name: 'Diagnostico RexiAI', value: 24000, currency: 'EUR' })`
And neither `CompleteRegistration` nor `Schedule` is called anywhere in client tracking helpers
