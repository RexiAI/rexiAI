# AC-032-03: Bilingual `/quiz` redesign matching `automatizado.es` light-theme reference

## AC-032-13 — `/quiz` shows `LanguageSwitcher`, eyebrow pill, two-tone `<h1>`, exact subcopy, and `<h2>` question titles
Given the user navigates to `/quiz` in locale `es`
When question 1 renders
Then `LegalPageNav` renders the `ES / EN` `LanguageSwitcher`
And `<header className="quiz-header">` displays `.quiz-eyebrow-pill` reading `"DIAGNÓSTICO GRATUITO DE FUGA DE DATOS Y AUTOMATIZACIÓN"`
And the single `<h1>` reads `"Descubre cuánto dinero estáis perdiendo por fugas de datos y procesos manuales"` in two tone spans (`--color-ink-600` + `--color-ink-900`)
And the subtitle reads `"5 preguntas · 1 minuto · te llevas la cifra en pantalla, en euros y con tus propios números"`
And the question title inside `.quiz-card` is an `<h2>`
And `document.title` is `"Diagnóstico DLP y Automatización · RexiAI"`

## AC-032-14 — Progress bar shows `TU DIAGNÓSTICO · Pregunta {n} de 5` and integer `%` readout
Given the user steps through `/quiz` in locale `es`
When viewing questions 1 through 5 and the contact step
Then the left label reads `"TU DIAGNÓSTICO · Pregunta 1 de 5"` .. `"TU DIAGNÓSTICO · Pregunta 5 de 5"` and `"TU DIAGNÓSTICO · Último paso"`
And the right percentage readout displays `17%`, `33%`, `50%`, `67%`, `83%`, and `100%`
And the `<progress>` element has `value={stepIndex + 1}` and `max={6}`

## AC-032-15 — Live `ES ↔ EN` switch on `/quiz` translates everything without losing step or answers
Given the user has answered question 1 (`m365`) and is on question 2 in locale `es`
When the user clicks `EN` in `LanguageSwitcher`
Then `stepIndex` stays on question 2 and the stored `entorno` answer remains `'m365'`
And `document.title` becomes `"DLP & Automation Diagnostic · RexiAI"`
And `.quiz-eyebrow-pill`, two-tone `<h1>`, subtitle (`"5 questions · 1 minute · get your figure on screen, in euros and with your own numbers"`), progress label (`"YOUR DIAGNOSTIC · Question 2 of 5"`), `33%`, question 2 title/options, and `"← Previous question"` all render in English

## AC-032-16 — Soft-card / white-option layout, circular radio indicator, and token compliance
Given a question step renders on `/quiz`
When inspected
Then each `.quiz-option` contains a decorative `.quiz-option__radio` element
And clicking `"Otro entorno / servidores propios"` sets `aria-pressed="true"`, class `quiz-option--selected`, and reveals the custom environment input
And `Quiz.css` sets `.quiz-page` `background: var(--color-white)`, `.quiz-main` `max-width: 640px`, `.quiz-card` `background: var(--color-surface-50)`, and `.quiz-option` `background: var(--color-white)` with `min-height: 48px`
And neither `Quiz.css` nor `QuizForm.css` introduces raw hexadecimal color literals (`#...`)

## AC-032-17 — Contact step renders single `<h1>`, localized fields, `Ver mi informe →` / `See my report →`, and phone gating
Given the user completes all 5 questions on `/quiz`
When the contact step renders in `es`
Then `.quiz-header` is omitted and the card title is the single `<h1>` `"¿A dónde te mandamos el informe?"`
And the submit button reads `"Ver mi informe →"` (submitting: `"Calculando informe..."`) and the RGPD link points to `"/privacy"`
When switching to `en` on the contact step
Then the `<h1>` reads `"Where should we send your report?"`, field labels (`Name *`, `Company (optional)`, `Work email *`, `Phone *` / `Phone (optional)`, `Who decides on security and automation? *`) and dial code `aria-label` (`International dial code`) render in English, submit button reads `"See my report →"`, and the RGPD link points to `"/privacy"`
And phone stays required for qualified leads (`50_150`) and optional for `<20` leads (`menos_20`)
And submitting navigates to canonical `"/result"` (not `"/resultado"`)

## AC-032-18 — Canonical English routing with legacy aliases preserved
Given `isResultPath`, `isResultadoPath`, `isPrivacyPath`, and `isLegalNoticePath` in `src/pages/routing.ts`
When `window.location.pathname` is `"/result"` or `"/result/"`
Then `isResultPath()` and its alias `isResultadoPath()` both return `true`
When `window.location.pathname` is `"/resultado"` or `"/resultado/"`
Then `isResultPath()` and `isResultadoPath()` both return `true` (legacy alias)
When `window.location.pathname` is `"/privacidad"` or `"/aviso-legal"`
Then `isPrivacyPath()` and `isLegalNoticePath()` still return `true` (legacy aliases preserved)
And every rendered `<a href>` in `CookieConsentBanner`, `QuizFooter`, `QuizContactForm`, and `Footer` points strictly to `"/privacy"` or `"/legal"` in both `es` and `en`
