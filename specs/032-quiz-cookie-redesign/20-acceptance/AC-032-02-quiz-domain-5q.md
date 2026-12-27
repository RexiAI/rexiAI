# AC-032-02: Quiz domain 5 questions, updated weights, 4 categories & ES/EN i18n

## AC-032-06 — QUIZ_QUESTIONS defines exactly 5 active questions with weights summing to 1.00
Given the exported `QUIZ_QUESTIONS` array, `getQuizQuestions`, and `ROL_WEIGHT`
When inspected
Then `QUIZ_QUESTIONS` and `getQuizQuestions('es')` have length 5 with IDs `['entorno', 'ia_confidencial', 'normativa_brechas', 'horas_manuales', 'empleados']`
And `'frecuencia_fuga'` does not appear in `QuestionId`, `QUIZ_QUESTIONS`, `INITIAL_ANSWERS`, or `QUESTION_LABELS`
And the weights are `entorno: 0.20`, `ia_confidencial: 0.25`, `normativa_brechas: 0.20`, `horas_manuales: 0.15`, `empleados: 0.10`
And summing all 5 question weights plus `ROL_WEIGHT` (`0.10`) equals `1.00`

## AC-032-07 — `getQuizQuestions('en')` and `getRolOptions('en')` return complete English translations matching scoring metadata
Given `getQuizQuestions('en')` and `getRolOptions('en')`
When compared with the default `'es'` exports
Then all 5 question IDs, option values, weights, scores, flags, `horasSemana`, `disqualify`, and `requiresText` match identically
And question titles, subtitles, option labels, and role labels are translated into English (e.g. `"What main work environment does your company use?"`, `"Fewer than 20 employees"`, `"Me (Executive / CEO / CIO / CISO / IT Lead)"`)

## AC-032-08 — High-fit company scores 100, computes annual impact, and builds 4 localized categories
Given answers `{ entorno: 'm365', ia_confidencial: 'sin_controles', normativa_brechas: 'exigencia_normativa', horas_manuales: 'mas_10h', empleados: '50_150' }`
And `rol` is `'yo'`
When `evaluateQuiz` runs
Then `score` is `100`, `encaja` is `true`, `nivel` is `'critico'`
And `horasAnuales` is `576`, `diasLaborablesAnuales` is `72`, and `costeOportunidad` is `28800`
And ES categories are `['Entorno corporativo', 'Fuga en IA y canales externos', 'Cumplimiento y brechas', 'Carga manual y escala']` with scores `[100, 100, 100, 100]`
And calling `buildCategories(result.factors, answers, '', 'en')` returns `['Corporate environment', 'AI & external channel leakage', 'Compliance & breaches', 'Manual load & scale']` with English summaries

## AC-032-09 — Custom environment (`otro`) qualifies with a trimmed comment and disqualifies when blank
Given answers with `entorno: 'otro'` and otherwise high-fit answers
When `evaluateQuiz` runs with `entornoOtro` equal to `'  Nextcloud on-premise  '`
Then `factors.entorno.score` is `65`, `flag` is `'orange'`, `disqualify` is `false`, `encaja` is `true`, and `entorno_otro` is `'Nextcloud on-premise'`
When `evaluateQuiz` runs with `entornoOtro` equal to `'   '`
Then `score` is `0`, `encaja` is `false`, and `disqualifyReason` is `'entorno_sin_especificar'`

## AC-032-10 — Company size boundary (`menos_20` disqualifies, `20_50` qualifies)
Given otherwise high-fit answers and `rol` `'yo'`
When `empleados` is `'menos_20'`
Then `score` is `0`, `encaja` is `false`, and `disqualifyReason` is `'menos_20_empleados'`
When `empleados` is `'20_50'`
Then `factors.empleados.score` is `95`, `factors.empleados.flag` is `'green'`, and `encaja` is `true`

## AC-032-11 — Red flag caps, qualification threshold, and mixed-score category mapping hold
Given a raw score above 38 without a direct disqualifier
When 1 factor has `flag: 'red'` then `applyScoreCaps` returns `<= 38` and `isQualified` returns `false`
When 2 or more factors have `flag: 'red'` then `applyScoreCaps` returns `<= 20` and `isQualified` returns `false`
And `isQualified(40, false)` is `true` while `isQualified(39, false)` is `false`
And answers `{ entorno: 'google', ia_confidencial: 'controlado', normativa_brechas: 'preventivo', horas_manuales: 'entre_2_5h', empleados: '20_50' }` with `rol: 'solo_informo'` yield category scores `[95, 30, 65, 85]`, `horasAnuales: 168`, and `costeOportunidad: 8400`

## AC-032-12 — `validateContactForm` returns localized ES and EN error messages
Given empty `nombre`, invalid `email`, empty required `phoneNumber`, and empty `rol`
When `validateContactForm(values, true, 'es')` runs
Then errors are `'Indica tu nombre.'`, `'Introduce un email corporativo válido.'`, `'Indica un teléfono de contacto para coordinar el diagnóstico.'`, and `'Selecciona tu rol en la decisión.'`
When `validateContactForm(values, true, 'en')` runs
Then errors are `'Please enter your name.'`, `'Please enter a valid work email.'`, `'Please provide a contact phone number to coordinate the diagnostic.'`, and `'Please select your role in the decision.'`
When `phoneNumber` has fewer than 6 digits (`'123'`)
Then `validateContactForm` returns `'Introduce un número de teléfono válido.'` in `'es'` and `'Please enter a valid phone number.'` in `'en'`
