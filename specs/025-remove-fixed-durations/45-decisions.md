Condition: Acceptance criteria ambiguous — `00-informal.md` requirement 4 bans `24 h` / `24 hours`, while `src/i18n/locales/es.ts` `contact.body` contains `"24 horas laborables"` (email-reply SLA, matched in EN by `"one business day"`), and requirement 2 scopes the 24h-to-48h change specifically to `pricing.intro`.
Options: (A) Match `24 h` and `24 hours` with word boundaries (`/\b24\s*h\b/i`, `/\b24\s*hours\b/i`) so `contact.body`'s `"24 horas laborables"` email SLA is preserved untouched; (B) Also rewrite `es.contact.body` to remove `"24 horas laborables"`.
Chosen: Option A — match `24 h` and `24 hours` with word boundaries and leave `es.contact.body` untouched.
Why: Most conservative reversible option; requirement 2 explicitly scopes the proposal turnaround unification to `pricing.intro`, and `contact.body` is an email response SLA rather than a proposal or delivery duration promise.
Reversibility: High — editing `es.contact.body` later is a one-line copy change if desired.
At: 2026-12-20T20:06:00Z
