# 030 — Autopilot decisions

Condition: Acceptance criteria ambiguous — weighted score formula weights not specified numerically in `00-informal.md`.
Options: Equal weights across all 7 inputs; domain-weighted distribution summing to 1.0 prioritizing IA/DLP exposure and environment.
Chosen: Explicit weights summing to 1.0: `entorno` 0.15, `ia_confidencial` 0.20, `frecuencia_fuga` 0.20, `normativa_brechas` 0.15, `horas_manuales` 0.10, `empleados` 0.10, `rol` 0.10.
Why: Reflects DLP/IA risk signal while keeping all 6 questions and decision-maker `rol` represented in a simple, deterministic formula.
Reversibility: Single constant table in `src/domain/quizScoring.ts`; changing weights is a one-line edit.
At: 2026-12-25T13:50:00Z

Condition: Acceptance criteria ambiguous — Meta Pixel `VeCalendario` event passes `value: costeOportunidad, currency: 'EUR'`, while UI must show annual manual hours rather than a fixed incident-cost tariff.
Options: Pass `value: 0`; pass `horasAnuales` directly as EUR; compute `costeOportunidad = horasAnuales * 50` (conservative €50/h internal IT/admin cost proxy) for the Pixel event only while UI displays hours and working days only.
Chosen: Compute `costeOportunidad = horasAnuales * 50` for the Meta Pixel `VeCalendario` `value` parameter, and render only annual manual hours and equivalent working days on `/resultado`.
Why: Gives Meta Ads a meaningful positive EUR value signal proportional to lead workload without showing an unverified monetary claim in the UI.
Reversibility: Single multiplier constant in `src/domain/quizScoring.ts`.
At: 2026-12-25T13:50:00Z

Condition: Acceptance criteria ambiguous — attribution persistence behavior when a visitor navigates from a UTM-tagged landing URL to `/quiz` without query params.
Options: Overwrite `localStorage.diag_attrib` on every page load (clearing UTMs); preserve existing UTM/`fbclid` values unless new UTM/`fbclid` parameters are present in the current URL.
Chosen: Preserve previously stored UTM/`fbclid` values when the current URL has no new UTM/`fbclid` parameters, and overwrite when new attribution parameters arrive.
Why: Prevents losing ad attribution during internal SPA/page navigation from `/` to `/quiz` and `/resultado`.
Reversibility: Isolated inside `captureAttribution` in `src/domain/quizTracking.ts`.
At: 2026-12-25T13:50:00Z

Condition: Acceptance criteria ambiguous — whether retiring `BookingWidget` should delete its source files now or decouple it from `BookingSection.tsx` first.
Options: Delete `BookingWidget.tsx`, `src/components/booking/**`, and `api/bookings/**` immediately; replace `<BookingWidget />` in `BookingSection.tsx` with `/quiz` + Cal.com CTAs and leave legacy files untouched for a dedicated cleanup spec.
Chosen: Replace `<BookingWidget />` in `BookingSection.tsx` with `/quiz` and Cal.com links without deleting legacy booking backend/widget files.
Why: `00-informal.md` explicitly allows removing the old widget in a dedicated task; keeping legacy files avoids breaking unrelated booking/Stripe backend tests in this spec.
Reversibility: Completely reversible; legacy files can be removed cleanly in a follow-up spec.
At: 2026-12-25T13:50:00Z
