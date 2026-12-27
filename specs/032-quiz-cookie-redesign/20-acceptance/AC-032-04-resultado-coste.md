# AC-032-04: Euro cost helper & fully bilingual `/result`

## AC-032-19 — `formatEuroAmount` formats zero, 4-digit, and 5-digit euro amounts in Spanish style
Given the pure helper `formatEuroAmount(amount)` in `src/domain/quizFormat.ts`
When called with `0`, `4800`, and `28800`
Then `formatEuroAmount(0)` matches `/^0[\s\u00a0]€$/`
And `formatEuroAmount(4800)` matches `/^4\.800[\s\u00a0]€$/`
And `formatEuroAmount(28800)` matches `/^28\.800[\s\u00a0]€$/`

## AC-032-20 — Qualified `/result` displays `28.800 €`, `576`, `72`, `100/100`, and 4 categories in ES
Given `localStorage.diag_result` holds a qualified high-fit result (`horasAnuales: 576`, `diasLaborablesAnuales: 72`, `costeOportunidad: 28800`, `score: 100`)
When `Resultado` renders in locale `es`
Then `LegalPageNav` shows `LanguageSwitcher` and `document.title` is `"Resultado de tu diagnóstico · RexiAI"`
And the 4 `.resultado-metric` cards display `28.800 €` (highlighted first metric with `~12 h/sem × 48 semanas × 50 €/h`), `576`, `72`, and `100/100`
And the 4 category headings read `'Entorno corporativo'`, `'Fuga en IA y canales externos'`, `'Cumplimiento y brechas'`, and `'Carga manual y escala'`

## AC-032-21 — Live `ES ↔ EN` switch on qualified `/result` re-renders report without retaking quiz
Given `localStorage.diag_result` holds the Spanish-created qualified result
When the user switches `LanguageSwitcher` to `EN` on `/result`
Then `document.title` becomes `"Your diagnostic result · RexiAI"`
And the badge reads `"Critical risk · 100/100"`
And metric labels read in English (`"estimated annual cost of manual tasks (~12 h/week × 48 weeks × 50 €/h)"`, `"manual hours lost per year (~12 h/week × 48 weeks)"`, `"equivalent working days"`, `"exposure score"`)
And the 4 categories read `'Corporate environment'`, `'AI & external channel leakage'`, `'Compliance & breaches'`, and `'Manual load & scale'`
And the booking promise reads `"Free · 30 min · DLP diagnostic (read-only, CISSP auditor)"` and iframe `title` reads `"Book diagnostic session on Cal.com"`

## AC-032-22 — Non-default weekly hours compute dynamic label copy in ES and EN
Given `localStorage.diag_result` holds `horasAnuales: 360`, `diasLaborablesAnuales: 45`, `costeOportunidad: 18000` (`7,5 h/sem`)
When `Resultado` renders in `es` and `en`
Then the first metric shows `18.000 €` with `~7,5 h/sem × 48 semanas × 50 €/h` in `es` and `~7.5 h/week × 48 weeks × 50 €/h` (or `~7,5`) in `en`
And the second and third metrics show `360` and `45`

## AC-032-23 — `ResultadoNotQualified` and `ResultadoFollowUpForm` render fully in ES and EN while Cal.com & `VeCalendario` remain gated
Given a qualified result with marketing consent accepted
When `Resultado` renders
Then the Cal.com pre-filled iframe renders and `VeCalendario` fires once with `value: 28800` and `currency: 'EUR'`
Given a non-qualified result (`empleados: 'menos_20'`)
When `Resultado` renders in `es`
Then no Cal.com iframe renders and `"<20 empleados"` and `"Pasos prácticos"` are visible
When the user switches to `en`
Then `"<20 employees"`, `"Practical steps you can apply today"`, `"Still want us to take a look?"`, `"Tell us briefly about your context"`, and `"Send inquiry"` render cleanly
