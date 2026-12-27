# 032-quiz-cookie-redesign

> Spec pipeline archive. Original source: `specs/032-quiz-cookie-redesign/` (deleted by this script).
> Archived: 2026-12-27

## Original ask

# Spec 032 — Rediseño del quiz (5 preguntas + gancho económico + bilingüe ES/EN) y banner de cookies en español

## Contexto y objetivo

Actualizar dos superficies clave de conversión y cumplimiento en RexiAI (`rexi-ai.com`), respetando las tres decisiones confirmadas tras la revisión humana y la captura de referencia de `automatizado.es` aportada por el usuario:

1. **Banner de cookies en español (y equivalente en inglés)** con un tono claro, breve y no alarmista (*"Usamos cookies analíticas para mejorar tu experiencia"*), manteniendo el cumplimiento estricto de AEPD / LSSI-CE art. 22.2 / RGPD (bloqueo previo, botones `"Rechazar"` en outline y `"Aceptar"` en relleno sólido al mismo nivel visual en primera capa, enlace a segunda capa y revocación permanente desde el pie de página).
2. **Quiz de diagnóstico (`/quiz`) y resultado (`/result`) 100 % bilingües (ES/EN)** siguiendo la estructura visual y el copy de la captura de referencia de `automatizado.es` (adaptado al sistema de diseño claro steel-navy existente en `src/index.css`, sin colores hexadecimales crudos en CSS nuevo):
   - Barra superior con marca `RexiAI` a la izquierda y selector `ES / EN` en formato pill a la derecha (`LegalPageNav` con `showLanguageSwitcher={true}`).
   - **Eyebrow pill centrada** con punto indicador a la izquierda y texto en mayúsculas.
   - **Título gancho `<h1>` en dos tonos** (primera cláusula en `--color-ink-600`, segunda cláusula en `--color-ink-900` en negrita).
   - **Subtítulo bajo el `<h1>`** adaptado de la captura (*"5 preguntas · 1 minuto · te llevas la cifra en pantalla, en euros y con tus propios números"*).
   - **Barra de progreso encima de la tarjeta** con etiqueta `TU DIAGNÓSTICO · Pregunta {n} de 5` a la izquierda y porcentaje (`Math.round(((stepIndex + 1) / (totalSteps + 1)) * 100)%`) a la derecha.
   - **Tarjeta de pregunta con fondo suave** (`--color-surface-50`) sobre página blanca (`--color-white`), con **tarjetas de opción blancas** (`--color-white`) e indicador circular tipo radio a la izquierda (`quiz-option__radio`).
   - Reducir de **6 a 5 preguntas** suficientes para cualificar sin fricción.
   - Mostrar el **coste anual estimado en euros** (`costeOportunidad`) de forma destacada en `/result` para cumplir la promesa del título gancho.
   - **Toda la web bilingüe:** cambiar entre `ES` y `EN` con `LanguageSwitcher` en `/quiz` y `/result` actualiza inmediatamente textos, preguntas, opciones, validación, pie de página, título del documento y el informe `/result` completo sin perder respuestas ni el paso actual.
3. **URIs canónicas consistentes en inglés:** todos los enlaces visibles (`<a href>`) y navegaciones SPA en **ambos idiomas (`es` y `en`)** usan rutas canónicas en inglés: `/`, `/quiz`, `/result`, `/privacy`, `/legal` y `/login`.
   - En `src/pages/routing.ts`, exportar `isResultPath()` (manteniendo `isResultadoPath` como alias exportado a `isResultPath` para no romper imports existentes), devolviendo `true` tanto para `/result` (canónica) como para `/resultado` (alias heredado), ignorando barras finales.
   - `useQuizFlow.ts` navega a `'/result'` (canónica) al enviar el quiz.
   - Mantener `/privacidad` como alias heredado en `isPrivacyPath()` (usado por `src/__tests__/privacy-page.test.tsx`) y `/aviso-legal` como alias heredado en `isLegalNoticePath()` (usado por `src/__tests__/AC-023-mutation-kill.test.ts`).
   - Todos los `<a href>` renderizados en `CookieConsentBanner.tsx`, `QuizFooter.tsx`, `QuizContactForm.tsx` y `Footer.tsx` apuntan estrictamente a `/privacy` y `/legal` tanto en ES como en EN.
   - Las rutas serverless de API (`api/quiz-submit.ts`, `api/quiz-noencaja.ts`, `api/admin.ts`, `api/config.ts`) permanecen sin cambios.

---

## 1. Banner de cookies (`src/components/CookieConsentBanner.tsx`, `CookieConsentBanner.css`, `Footer.tsx`, `QuizFooter.tsx`)

### 1.1 Copy de primera capa (claro y alineado con AEPD)

- **Español (`es`, idioma por defecto):**
  - `region`: `'Preferencias de cookies'`
  - `title`: `'Usamos cookies analíticas para mejorar tu experiencia'`
  - `body`: `'Utilizamos cookies analíticas y de medición para entender cómo usas la web, medir nuestras campañas y mejorar tu experiencia. Puedes aceptarlas o rechazarlas en cualquier momento.'`
  - `policyLink`: `'Política de Privacidad'` (enlace canónico en inglés a `/privacy`)
  - `reject`: `'Rechazar'`
  - `accept`: `'Aceptar'`
- **Inglés (`en`):**
  - `region`: `'Cookie preferences'`
  - `title`: `'We use analytics cookies to improve your experience'`
  - `body`: `'We use analytics and measurement cookies to understand how you use the site, measure our campaigns, and improve your experience. You can accept or reject them at any time.'`
  - `policyLink`: `'Privacy Policy'` (enlace a `/privacy`)
  - `reject`: `'Reject'`
  - `accept`: `'Accept'`

### 1.2 Estilo de botones y requisitos de cumplimiento (AEPD / LSSI-CE / RGPD)

- **Estilo confirmado de botones en primera capa:** mantener `Rechazar` / `Reject` como botón outline (`background: var(--color-white)`, `color: var(--color-accent)`, `border: 1px solid var(--color-accent-border)`) y `Aceptar` / `Accept` como botón relleno sólido (`background: var(--color-accent)`, `color: var(--color-white)`, `border: 1px solid var(--color-accent)`), ambos lado a lado en la primera capa con **igual `min-height: 44px`, igual padding, mismo tamaño de fuente y mismo `font-weight`** (sin ocultar el rechazo en un menú secundario).
- **Bloqueo previo obligatorio:** `loadMetaPixel()` solo se ejecuta cuando `consent === 'accepted'`. Nunca se carga antes de la decisión del usuario ni cuando `consent === 'rejected'`.
- **Segunda capa intacta:** mantener `src/content/analyticsDisclosure.ts` con el detalle de Meta Pixel (`Meta Platforms Ireland Ltd.`) y `Vercel Web Analytics` (sin cookies, interés legítimo art. 6.1.f RGPD), y sin caracteres en-dash/em-dash (`–`/`—`) para preservar `AC-027-privacy-analytics-disclosure.test.ts`.
- **Revocación permanente desde el pie de página (bilingüe):**
  - En `Footer.tsx`: añadir un `<button type="button" className="footer__link footer__link--btn">` que invoque `clearCookieConsent()` usando `dict.footer.cookiePreferences` (`Preferencias de cookies` en ES / `Cookie preferences` en EN). Se usa `<button>` (no `<a>`) para respetar `AC-023-render-structure.test.ts` (`footer.querySelectorAll('a.footer__link')` debe seguir teniendo longitud 2).
  - En `QuizFooter.tsx`: usar `useI18n()` para renderizar enlaces y textos localizados (URIs siempre canónicas en inglés):
    - ES: `Política de privacidad` (`/privacy`), `Aviso legal` (`/legal`), botón `Preferencias de cookies`.
    - EN: `Privacy policy` (`/privacy`), `Legal notice` (`/legal`), botón `Cookie preferences`.
    - El botón invoca `clearCookieConsent()` para borrar `localStorage.rexi_cookie_consent`, emitir `CONSENT_CHANGE_EVENT` y reabrir el banner inmediatamente.

---

## 2. Dominio del quiz: 5 preguntas, scoring e i18n (`src/domain/quizTypes.ts`, `quizQuestionsDataA.ts`, `quizQuestionsDataB.ts`, `quizQuestions.ts`, `quizScoring.ts`, `quizScoringFactors.ts`, `quizScoringReport.ts`, `quizCategoryCopy.ts`, `quizValidation.ts`, `quizFormat.ts`, `src/pages/quizSubmission.ts`, `api/_lib/quiz/quizEmailBody.ts`)

Reducir `QUIZ_QUESTIONS` de 6 a **5 preguntas cualificadoras** eliminando `frecuencia_fuga` como pregunta separada e integrando los canales externos no controlados (WhatsApp, enlaces abiertos, correo personal) dentro de `ia_confidencial`.

Todos los helpers puros de dominio aceptan un parámetro opcional `locale: Locale = 'es'` para mantener compatibilidad determinista con los emails de operador del backend (`api/_lib/quiz/quizEmailBody.ts`) y con tests existentes:
- `getQuizQuestions(locale: Locale = 'es'): readonly QuizQuestion[]`
- `getRolOptions(locale: Locale = 'es'): readonly RolOption[]`
- `buildCategories(factors, answers, entornoOtro = '', locale: Locale = 'es')`
- `validateContactForm(values, requiresPhone, locale: Locale = 'es')`
- `formatEuroAmount(amount: number): string` (en `src/domain/quizFormat.ts`, siempre con separador de miles en punto y sufijo ` €`, p. ej. `4.800 €` y `28.800 €`, sin depender del comportamiento inconsistente de `es-ES` con 4 dígitos).

Las exportaciones existentes `QUIZ_QUESTIONS` y `ROL_OPTIONS` siguen disponibles con el contenido por defecto en español (`es`).

### 2.1 Las 5 preguntas (pesos = 0.90 + `ROL_WEIGHT` 0.10 = 1.00)

1. **`entorno`** (peso `0.20`):
   - **ES:** *¿Qué entorno de trabajo usa principalmente tu empresa?*
     - Subtítulo: `Cada plataforma tiene puntos de fuga distintos (permisos, enlaces compartidos y correo).`
     - `m365`: `Microsoft 365 (Teams, SharePoint, OneDrive, Outlook)` (100, green)
     - `google`: `Google Workspace (Drive, Gmail, Docs)` (95, green)
     - `mixto`: `Mixto (Microsoft 365 + Google Workspace)` (100, green)
     - `otro`: `Otro entorno / servidores propios` (65, orange, `requiresText: true`; si `entorno_otro` queda vacío tras `.trim()`, descalifica con `score: 0`, `flag: 'red'`, `disqualifyReason: 'entorno_sin_especificar'`).
   - **EN:** *What main work environment does your company use?*
     - Subtítulo: `Each platform has different leak points (permissions, shared links, and email).`
     - `m365`: `Microsoft 365 (Teams, SharePoint, OneDrive, Outlook)`
     - `google`: `Google Workspace (Drive, Gmail, Docs)`
     - `mixto`: `Mixed (Microsoft 365 + Google Workspace)`
     - `otro`: `Other environment / on-premise servers`

2. **`ia_confidencial`** (peso `0.25`):
   - **ES:** *¿Cómo salen hoy datos internos fuera de vuestro control (IA pública, enlaces abiertos o WhatsApp)?*
     - Subtítulo: `Pegar contratos, nóminas o código en IA pública o compartir por canales sin control saca datos fuera de tu empresa.`
     - `sin_controles`: `Se pegan en IA pública o se envían por WhatsApp/correo personal sin control` (100, green)
     - `uso_informal`: `Probablemente ocurre cada semana, pero no tenemos visibilidad ni alertas` (95, green)
     - `politica_papel`: `Tenemos normas en papel, pero sin bloqueo técnico real` (80, green)
     - `controlado`: `Todo está restringido a nivel técnico (solo IA corporativa y permisos controlados)` (30, orange)
   - **EN:** *How do internal data leave your control today (public AI, open links, or WhatsApp)?*
     - Subtítulo: `Pasting contracts, payroll, or code into public AI or sharing via uncontrolled channels moves data outside your company.`
     - `sin_controles`: `Data are pasted into public AI or sent via WhatsApp/personal email without controls`
     - `uso_informal`: `It probably happens every week, but we have no visibility or alerts`
     - `politica_papel`: `We have written policies, but no technical blocking in place`
     - `controlado`: `Everything is technically restricted (corporate AI and controlled permissions only)`

3. **`normativa_brechas`** (peso `0.20`):
   - **ES:** *¿Qué presión normativa o de clientes tiene tu empresa en protección de datos?*
     - Subtítulo: `Evalúa el impacto regulatorio o contractual ante una auditoría o incidente.`
     - `exigencia_normativa`: `Exigencia normativa o de clientes (ISO 27001, NIS2, ENS, RGPD, auditorías)` (100, green)
     - `contratos_sensibles`: `Nos preocupa una fuga o la salida de un empleado clave con datos sensibles` (90, green)
     - `preventivo`: `Algo, pero aún no lo hemos priorizado` (65, green)
     - `ninguna`: `No es una prioridad ahora mismo` (25, orange)
   - **EN:** *What regulatory or client pressure does your company face on data protection?*
     - Subtítulo: `Assesses regulatory or contractual impact in case of an audit or incident.`
     - `exigencia_normativa`: `Regulatory or client requirement (ISO 27001, NIS2, ENS, GDPR, audits)`
     - `contratos_sensibles`: `We are concerned about a leak or a key employee leaving with sensitive data`
     - `preventivo`: `Some pressure, but we have not prioritized it yet`
     - `ninguna`: `Not a priority right now`

4. **`horas_manuales`** (peso `0.15`):
   - **ES:** *¿Cuántas horas a la semana pierde tu equipo en tareas manuales repetitivas o controlando archivos y permisos?*
     - Subtítulo: `Copiar datos entre correo/Excel/ERP, preparar auditorías o revisar dónde acaban los documentos.`
     - `mas_10h`: `Más de 10 horas a la semana` (100, green, `horasSemana: 12`)
     - `entre_5_10h`: `Entre 5 y 10 horas a la semana` (90, green, `horasSemana: 7.5`)
     - `entre_2_5h`: `Entre 2 y 5 horas a la semana` (75, green, `horasSemana: 3.5`)
     - `menos_2h`: `Menos de 2 horas a la semana` (45, orange, `horasSemana: 1`)
   - **EN:** *How many hours per week does your team lose on repetitive manual tasks or managing files and permissions?*
     - Subtítulo: `Copying data across email/Excel/ERP, preparing audits, or checking where documents end up.`
     - `mas_10h`: `More than 10 hours per week`
     - `entre_5_10h`: `Between 5 and 10 hours per week`
     - `entre_2_5h`: `Between 2 and 5 hours per week`
     - `menos_2h`: `Less than 2 hours per week`

5. **`empleados`** (peso `0.10`):
   - **ES:** *¿Cuántas personas trabajan actualmente en tu empresa?*
     - Subtítulo: `Nos ayuda a dimensionar el alcance y las prioridades de tu diagnóstico.`
     - `mas_150`: `Más de 150 empleados` (100, green)
     - `50_150`: `Entre 50 y 150 empleados` (100, green)
     - `20_50`: `Entre 20 y 50 empleados` (95, green)
     - `menos_20`: `Menos de 20 empleados` (0, red, `disqualify: true`, `disqualifyReason: 'menos_20_empleados'`)
   - **EN:** *How many people currently work at your company?*
     - Subtítulo: `Helps us size the scope and priorities of your diagnostic.`
     - `mas_150`: `More than 150 employees`
     - `50_150`: `Between 50 and 150 employees`
     - `20_50`: `Between 20 and 50 employees`
     - `menos_20`: `Fewer than 20 employees`

- **`rol` (en formulario de contacto, peso `ROL_WEIGHT = 0.10`):**
  - `yo`: ES `Yo (Dirección / CEO / CIO / CISO / Responsable IT)` / EN `Me (Executive / CEO / CIO / CISO / IT Lead)` (100, green)
  - `compartido`: ES `Yo, con socios o dirección` / EN `Me, with partners or leadership` (95, green)
  - `influyo`: ES `Otra persona aprueba el presupuesto` / EN `Someone else approves the budget` (80, green)
  - `solo_informo`: ES `Lo propongo a dirección` / EN `I will propose it to leadership` (65, green)

### 2.2 Reglas de scoring, impacto y categorías

- Se mantienen intactos los límites de red flags (`1 red <= 38`, `>=2 red <= 20`, descalificador `= 0`) y el umbral de cualificación (`score >= 40 && !hasDisqualifier`).
- Se mantienen intactas las fórmulas de impacto:
  - `horasAnuales = Math.round(horasSemana * 48)`
  - `diasLaborablesAnuales = Math.round(horasAnuales / 8)`
  - `costeOportunidad = horasAnuales * 50`
- Actualizar `buildCategories` para calcular **4 categorías de exposición** a partir de las 5 preguntas (sin referenciar `frecuencia_fuga`) y localizar nombre + resumen según `locale`:
  1. ES `Entorno corporativo` / EN `Corporate environment` → `factors.entorno.score`
  2. ES `Fuga en IA y canales externos` / EN `AI & external channel leakage` → `factors.ia_confidencial.score`
  3. ES `Cumplimiento y brechas` / EN `Compliance & breaches` → `factors.normativa_brechas.score`
  4. ES `Carga manual y escala` / EN `Manual load & scale` → `Math.round((factors.horas_manuales.score + factors.empleados.score) / 2)`
- Actualizar `INITIAL_ANSWERS` en `src/pages/quizSubmission.ts` y `QUESTION_LABELS` en `api/_lib/quiz/quizEmailBody.ts` eliminando `frecuencia_fuga` y reflejando las 5 claves activas.

### 2.3 Mensajes de validación localizados (`src/domain/quizValidation.ts`)

`validateContactForm(values, requiresPhone, locale: Locale = 'es')`:
- Nombre vacío: ES `'Indica tu nombre.'` / EN `'Please enter your name.'`
- Email inválido: ES `'Introduce un email corporativo válido.'` / EN `'Please enter a valid work email.'`
- Teléfono obligatorio ausente: ES `'Indica un teléfono de contacto para coordinar el diagnóstico.'` / EN `'Please provide a contact phone number to coordinate the diagnostic.'`
- Teléfono inválido (< 6 dígitos): ES `'Introduce un número de teléfono válido.'` / EN `'Please enter a valid phone number.'`
- Rol ausente: ES `'Selecciona tu rol en la decisión.'` / EN `'Please select your role in the decision.'`

---

## 3. Rediseño visual del quiz inspirado en la captura de referencia de `automatizado.es` (`src/pages/Quiz.tsx`, `Quiz.css`, `QuizForm.css`, `src/components/quiz/QuizQuestionStep.tsx`, `QuizContactForm.tsx`, `QuizContactFields.tsx`, `QuizPhoneField.tsx`, `QuizRolField.tsx`)

- **Navegación superior:** `LegalPageNav` con `showLanguageSwitcher={true}` (por defecto) tanto en `/quiz` como en `/result` (marca `RexiAI` a la izquierda, selector pill `ES / EN` a la derecha).
- **Cabecera centrada (`<header className="quiz-header">`)** visible encima de la barra de progreso en los pasos de pregunta:
  - **Eyebrow pill** (`.quiz-eyebrow-pill`, borde fino `--color-border-200`, `border-radius: var(--radius-full)`, punto circular `--color-accent` a la izquierda, texto en mayúsculas):
    - ES: `DIAGNÓSTICO GRATUITO DE FUGA DE DATOS Y AUTOMATIZACIÓN`
    - EN: `FREE DATA LEAKAGE & AUTOMATION DIAGNOSTIC`
  - **Título `<h1>` en dos tonos** (`.quiz-header__title`, primera cláusula en `--color-ink-600`, segunda cláusula en `--color-ink-900` con `font-weight: 700`):
    - ES: `Descubre cuánto dinero estáis perdiendo` `por fugas de datos y procesos manuales`
    - EN: `Discover how much money you are losing` `to data leaks and manual processes`
  - **Subtítulo bajo el `<h1>`** (`.quiz-header__subtitle`):
    - ES: `5 preguntas · 1 minuto · te llevas la cifra en pantalla, en euros y con tus propios números`
    - EN: `5 questions · 1 minute · get your figure on screen, in euros and with your own numbers`
- **Barra de progreso continua encima de la tarjeta** (`.quiz-progress`):
  - Fila superior (`.quiz-progress__top`, flex `space-between`):
    - Izquierda (`.quiz-progress__label`):
      - Pasos de pregunta: ES `TU DIAGNÓSTICO · Pregunta {n} de 5` / EN `YOUR DIAGNOSTIC · Question {n} of 5`
      - Paso de contacto: ES `TU DIAGNÓSTICO · Último paso` / EN `YOUR DIAGNOSTIC · Final step`
    - Derecha (`.quiz-progress__pct`): porcentaje entero `Math.round(((stepIndex + 1) / (totalSteps + 1)) * 100)%` (`17%`, `33%`, `50%`, `67%`, `83%`, y `100%` en contacto).
  - `<progress>` fino continuo (`value={stepIndex + 1}`, `max={totalSteps + 1}`).
- **Contenedor de tarjeta y opciones (adaptación clara de la captura de referencia usando tokens de `src/index.css`):**
  - Página `.quiz-page` con fondo blanco (`--color-white`), contenedor `.quiz-main` centrado (`max-width: 640px`).
  - Tarjeta `.quiz-card` con fondo suave (`--color-surface-50`), borde `1px solid var(--color-border-200)` y `border-radius: var(--radius-lg)`.
  - Título de pregunta dentro de la tarjeta como `<h2>` (un único `<h1>` por página en pasos de pregunta). En el paso de contacto se mantiene un único `<h1>` (`¿A dónde te mandamos el informe?` / `Where should we send your report?`).
  - Botones de opción `.quiz-option` con fondo blanco (`--color-white`), borde `1px solid var(--color-border-200)`, indicador circular tipo radio a la izquierda (`.quiz-option__radio` + punto interior al seleccionar), `min-height: 48px`, transición de borde/fondo en hover y estado activo (`aria-pressed`).
  - **Regla de tokens:** usar únicamente variables CSS existentes en `src/index.css` (sin colores hexadecimales crudos en CSS nuevo).
- **Textos bilingües de interacción en pasos de pregunta (`QuizQuestionStep.tsx`):**
  - Campo `entorno_otro`:
    - ES: label `Cuéntanos qué entorno usáis para evaluarlo`, placeholder `Ej.: Servidores on-premise + Nextcloud, AWS WorkDocs...`, botón `Continuar`
    - EN: label `Tell us which environment you use so we can assess it`, placeholder `e.g. On-premise servers + Nextcloud, AWS WorkDocs...`, botón `Continue`
  - Botón volver: ES `← Pregunta anterior` / EN `← Previous question`
  - `document.title` en `/quiz`: ES `'Diagnóstico DLP y Automatización · RexiAI'` / EN `'DLP & Automation Diagnostic · RexiAI'`
- **Paso de contacto bilingüe (`QuizContactForm.tsx`, `QuizContactFields.tsx`, `QuizPhoneField.tsx`, `QuizRolField.tsx`):**
  - Título (`<h1>`): ES `¿A dónde te mandamos el informe?` / EN `Where should we send your report?`
  - Subtítulo:
    - ES: `Tu cálculo está listo. Déjanos dónde enviarlo y verás al instante cuánto os cuestan al año las tareas manuales y vuestras 4 áreas críticas.`
    - EN: `Your calculation is ready. Tell us where to send it and you will instantly see how much manual tasks cost you each year and your 4 critical areas.`
  - Campos:
    - Nombre: ES `Nombre *` / EN `Name *`
    - Empresa: ES `Empresa (opcional)` / EN `Company (optional)`
    - Email: ES `Email corporativo *` / EN `Work email *`
    - Teléfono: ES `Teléfono *` / `Teléfono (opcional)` (`aria-label="Prefijo internacional"`) — EN `Phone *` / `Phone (optional)` (`aria-label="International dial code"`)
    - Rol: ES `¿Quién toma la decisión sobre seguridad y automatización? *` / placeholder `Selecciona una opción` — EN `Who decides on security and automation? *` / placeholder `Select an option`
  - Botones:
    - Atrás: ES `← Volver` / EN `← Back`
    - Envío: ES `Ver mi informe →` (enviando: `Calculando informe...`) / EN `See my report →` (enviando: `Calculating report...`)
  - Aviso RGPD:
    - ES: `Responsable: RexiAI · Finalidad: preparar y enviarte tu diagnóstico · Puedes ejercer tus derechos según nuestra ` + enlace `Política de privacidad` (`/privacy`) + `.`
    - EN: `Controller: RexiAI · Purpose: prepare and send your diagnostic · You can exercise your rights under our ` + enlace `Privacy policy` (`/privacy`) + `.`
- **Preservación de estado al cambiar idioma:** cambiar `ES ↔ EN` en `/quiz` NO reinicia `stepIndex`, `answers`, `entornoOtro`, `contact` ni `errors`.

---

## 4. `/result` bilingüe y coste anual en euros (`src/pages/Resultado.tsx`, `src/pages/routing.ts`, `src/components/quiz/ResultadoQualified.tsx`, `ResultadoNotQualified.tsx`, `ResultadoFollowUpForm.tsx`, `src/domain/quizFormat.ts`)

- Mostrar `costeOportunidad` formateado con `formatEuroAmount` (p. ej. `28.800 €`, `4.800 €`) como **primera métrica destacada** en `ResultMetrics` dentro de `ResultadoQualified.tsx`.
- **Re-cálculo de textos de categorías según idioma activo:** `ResultadoQualified` deriva los nombres y resúmenes de las 4 categorías en el idioma activo (`locale`) a partir de `result.answers`, `result.entorno_otro` y las puntuaciones guardadas (`buildCategories` o helper equivalente), de modo que cambiar `ES ↔ EN` en `/result` re-renderiza inmediatamente todo el informe sin volver a hacer el quiz.
- **Rama cualificada (`ResultadoQualified.tsx`) bilingüe:**
  - `document.title`: ES `'Resultado de tu diagnóstico · RexiAI'` / EN `'Your diagnostic result · RexiAI'`
  - Badges:
    - `>=80`: ES `Riesgo crítico · {score}/100` / EN `Critical risk · {score}/100`
    - `>=60`: ES `Prioridad alta · {score}/100` / EN `High priority · {score}/100`
    - `<60`: ES `Prioridad media · {score}/100` / EN `Medium priority · {score}/100`
  - Titular veredicto (`verdictHeading`): localizado ES/EN para los tres tramos (`>=80`, `>=60`, `<60`) con saludo personalizado si hay `contact.nombre`.
  - Subtítulo hero: ES `Resumen estimado a partir de tus respuestas sobre entorno, uso de IA, cumplimiento y carga manual.` / EN `Estimated summary based on your answers on environment, AI usage, compliance, and manual load.`
  - 3/4 métricas en `ResultMetrics` (visibles `28.800 €`, `576`, `72` y `100/100`):
    1. `{formatEuroAmount(result.costeOportunidad)}` — ES `coste anual estimado en tareas manuales (~{w} h/sem × 48 semanas × 50 €/h)` / EN `estimated annual cost of manual tasks (~{w} h/week × 48 weeks × 50 €/h)`
    2. `{result.horasAnuales}` — ES `horas manuales perdidas al año (~{w} h/sem × 48 semanas)` / EN `manual hours lost per year (~{w} h/week × 48 weeks)`
    3. `{result.diasLaborablesAnuales}` — ES `días laborables equivalentes` / EN `equivalent working days`
    4. `{result.score}/100` — ES `índice de exposición` / EN `exposure score`
  - Título categorías: ES `Las 4 áreas de exposición evaluadas` / EN `The 4 exposure areas assessed`
  - VSL opcional: ES `Cómo funciona el diagnóstico en modo lectura (3 min)` / EN `How the read-only diagnostic works (3 min)` (iframe `title` localizado)
  - Calendario Cal.com:
    - Título: ES `Reserva tu sesión de diagnóstico` / EN `Book your diagnostic session`
    - Promesa (`CALENDAR_PROMISE_COPY` + variante EN): ES `Gratuita · 30 min · Diagnóstico DLP (modo lectura, auditor CISSP)` / EN `Free · 30 min · DLP diagnostic (read-only, CISSP auditor)`
    - Preservar `title="Reservar sesión de diagnóstico en Cal.com"` en ES (o localized `Book diagnostic session on Cal.com` en EN), embed pre-rellenado y tracking `VeCalendario` condicionado a consentimiento.
- **Rama no cualificada (`ResultadoNotQualified.tsx` y `ResultadoFollowUpForm.tsx`) bilingüe:**
  - Badge: ES `Resultado del diagnóstico · Sin encaje inmediato` / EN `Diagnostic result · Not an immediate fit`
  - Motivos (`menos_20_empleados`, `entorno_sin_especificar`, prioridad baja): encabezados y cuerpos localizados ES/EN (manteniendo `<20 empleados` en ES y `<20 employees` en EN).
  - Pasos prácticos: título (`Pasos prácticos que puedes aplicar hoy mismo` / `Practical steps you can apply today`) y los 3 pasos localizados ES/EN.
  - Follow-up card + form: título (`¿Aun así quieres que lo miremos?` / `Still want us to take a look?`), descripción, campos (`Nombre`/`Name`, `Email`/`Email`, `Cuéntanos brevemente tu contexto`/`Tell us briefly about your context`), placeholder, botón (`Enviar consulta`/`Send inquiry`, enviando `Enviando...`/`Sending...`), confirmación (`role="status"`) y error (`role="alert"`) localizados ES/EN.

---

## 5. Tests unitarios, integración y E2E (`src/__tests__/`, `tests/e2e/quiz-and-cookies.e2e.ts`)

- Actualizar los tests `AC-030-*` existentes que fijaban 6 preguntas (`Pregunta X de 6`, `frecuencia_fuga`, nombres antiguos de categorías) y rutas `/resultado` para reflejar las 5 preguntas, nuevas categorías y navegación canónica a `/result` (manteniendo alias heredados `/resultado`, `/privacidad` y `/aviso-legal` verificados en `routing.ts`).
- Crear tests dedicados `AC-032-*` cubriendo todos los nuevos escenarios:
  - Banner de cookies ES/EN con copy analítico, igualdad métrica y contraste outline/solid, bloqueo previo de Meta Pixel, enlaces siempre a `/privacy`, revocación desde `Footer.tsx` (`<button>`) y `QuizFooter.tsx` bilingüe (enlaces siempre a `/privacy` y `/legal`).
  - Rutas canónicas en inglés (`isResultPath()` y alias `isResultadoPath` para `/result` y `/resultado`, `useQuizFlow` navega a `/result`, alias heredados `/privacidad` y `/aviso-legal` intactos en `routing.ts`).
  - Dominio de 5 preguntas, pesos = `1.00`, descalificación `entorno_otro` y `<20`, red flags, `formatEuroAmount` (incluyendo 4 dígitos `4.800 €` y 5 dígitos `28.800 €`), y localización `es`/`en` en preguntas, opciones, `rol`, categorías y validación.
  - UI `/quiz`: `LanguageSwitcher` visible, eyebrow pill, `<h1>` en dos tonos, subtítulo exacto adaptado, progreso con `%`, tarjeta `surface-50` + opciones blancas con radio circular, cambio `ES ↔ EN` sin perder paso ni respuestas, paso de contacto localizado con `Ver mi informe →` y enlace RGPD a `/privacy`.
  - UI `/result`: `LanguageSwitcher` visible, `28.800 €` / `576` / `72` / `100/100`, 4 categorías, cambio `ES ↔ EN` re-renderizando informe cualificado y no cualificado y `QuizFooter`.
- Crear `tests/e2e/quiz-and-cookies.e2e.ts` siguiendo el patrón CDP sin dependencias npm de `tests/e2e/landing.e2e.ts`:
  - Verifica banner de cookies en español con enlace a `/privacy`, bloqueo de Meta Pixel antes de aceptar, persistencia en `localStorage.rexi_cookie_consent` y reapertura desde `"Preferencias de cookies"` en el footer.
  - Verifica `/quiz`: `LanguageSwitcher` visible, eyebrow pill, `<h1>` dos tonos, subtítulo `5 preguntas · 1 minuto · te llevas la cifra en pantalla, en euros y con tus propios números`, progreso con `%`, cambio `ES ↔ EN` conservando respuestas/paso, enlace RGPD a `/privacy`, completa las 5 preguntas + formulario de contacto, navega a `/result`.
  - Verifica `/result`: URL canónica `/result`, coste en euros (`28.800 €`), horas anuales (`576`), días (`72`), 4 categorías, iframe de Cal.com, enlaces de `QuizFooter` a `/privacy` y `/legal`, cambio `ES ↔ EN` re-renderizando métricas, categorías y pie de página en inglés y de vuelta a español.
  - Verifica ausencia de desbordamiento horizontal (`scrollWidth <= innerWidth`) en desktop (`1280px`) y móvil (`390px`).

## Criterios de calidad

- `npm run lint`, `npm run test` y `npm run build` en verde.
- Complejidad ciclomática <= 6 por función; módulos pequeños y enfocados.
- Sin nuevos colores hexadecimales crudos en CSS; sin guiones en-dash/em-dash en textos legales/privacidad.
- Ningún commit/push fuera del flujo del pipeline.

## Tasks

# Spec 032 — Tasks: Rediseño del quiz (5 preguntas + gancho económico + bilingüe ES/EN) y banner de cookies en español

Design: `specs/032-quiz-cookie-redesign/15-design.md`
Goal contract: omitted (no pre-existing yes/no verifier script on base branch; using SDD)

## Task 1 — Banner de cookies (ES/EN) y revocación bilingüe desde el pie de página
**Files:** `src/components/CookieConsentBanner.tsx`, `src/components/CookieConsentBanner.css`, `src/components/Footer.tsx`, `src/components/quiz/QuizFooter.tsx`, `src/styles/footer-result.css`, `src/i18n/locales/es/support.ts`, `src/i18n/locales/en/support.ts`
**Acceptance:** `specs/032-quiz-cookie-redesign/20-acceptance/AC-032-01-cookie-banner-footer.md`

- `CookieConsentBanner.tsx` defines exact ES copy (`region`: `'Preferencias de cookies'`, `title`: `'Usamos cookies analíticas para mejorar tu experiencia'`, `body`: `'Utilizamos cookies analíticas y de medición para entender cómo usas la web, medir nuestras campañas y mejorar tu experiencia. Puedes aceptarlas o rechazarlas en cualquier momento.'`, `policyLink`: `'Política de Privacidad'`, `policyHref`: `'/privacy'`, `reject`: `'Rechazar'`, `accept`: `'Aceptar'`) and exact EN copy (`region`: `'Cookie preferences'`, `title`: `'We use analytics cookies to improve your experience'`, `body`: `'We use analytics and measurement cookies to understand how you use the site, measure our campaigns, and improve your experience. You can accept or reject them at any time.'`, `policyLink`: `'Privacy Policy'`, `policyHref`: `'/privacy'`, `reject`: `'Reject'`, `accept`: `'Accept'`). Both locales link strictly to canonical English `/privacy`.
- Confirmed button style in `CookieConsentBanner.css`: `Rechazar` / `Reject` is outline (`background: var(--color-white)`, `color: var(--color-accent)`, `border: 1px solid var(--color-accent-border)`) and `Aceptar` / `Accept` is solid fill (`background: var(--color-accent)`, `color: var(--color-white)`, `border: 1px solid var(--color-accent)`), rendered side-by-side on the first layer with identical `min-height: 44px`, `padding: var(--space-3) var(--space-6)`, `font-size: var(--text-sm2)`, and `font-weight: 600`.
- `loadMetaPixel()` is invoked inside `useConsentState` only when `consent === 'accepted'`; it is never called when `consent === null` or `consent === 'rejected'`.
- `CookieConsentBanner.css` introduces no raw hexadecimal color literals (`#...`); colors use CSS custom properties from `src/index.css`.
- `src/content/analyticsDisclosure.ts` remains unchanged and free of en-dash/em-dash (`–`/`—`) characters so `AC-027-privacy-analytics-disclosure.test.ts` stays green.
- `src/i18n/locales/es/support.ts` adds `footer.cookiePreferences: 'Preferencias de cookies'` and `src/i18n/locales/en/support.ts` adds `footer.cookiePreferences: 'Cookie preferences'`.
- `Footer.tsx` renders `<button type="button" className="footer__link footer__link--btn" onClick={clearCookieConsent}>{dict.footer.cookiePreferences}</button>` (preserving exactly 2 `a.footer__link` anchors required by `AC-023-render-structure.test.ts`).
- `QuizFooter.tsx` uses `useI18n()` to render localized labels with strictly canonical English `href`s (`es`: `Política de privacidad` → `/privacy`, `Aviso legal` → `/legal`, button `Preferencias de cookies`; `en`: `Privacy policy` → `/privacy`, `Legal notice` → `/legal`, button `Cookie preferences`) calling `clearCookieConsent()`.
- `.footer__link--btn` in `src/styles/footer-result.css` resets browser button chrome (`background: transparent`, `border: 0`, `padding: 0`, `font: inherit`, `cursor: pointer`) while keeping `.footer__link` `min-height: 44px`, underline, and color token.
- Clicking either footer button removes `localStorage.rexi_cookie_consent`, dispatches `CONSENT_CHANGE_EVENT`, and causes `CookieConsentBanner` to render again immediately.

## Task 2 — Dominio del quiz: 5 preguntas, pesos 1.00, 4 categorías e i18n (`locale = 'es'`)
**Files:** `src/domain/quizTypes.ts`, `src/domain/quizQuestionsDataA.ts`, `src/domain/quizQuestionsDataB.ts`, `src/domain/quizQuestions.ts`, `src/domain/quizScoring.ts`, `src/domain/quizScoringFactors.ts`, `src/domain/quizScoringReport.ts`, `src/domain/quizCategoryCopy.ts`, `src/domain/quizValidation.ts`, `src/pages/quizSubmission.ts`, `api/_lib/quiz/quizEmailBody.ts`
**Acceptance:** `specs/032-quiz-cookie-redesign/20-acceptance/AC-032-02-quiz-domain-5q.md`

- `QuestionId` in `src/domain/quizTypes.ts` contains exactly `'entorno' | 'ia_confidencial' | 'normativa_brechas' | 'horas_manuales' | 'empleados'` (removing `'frecuencia_fuga'`).
- Pure domain helpers accept an optional `locale: Locale = 'es'` parameter (keeping default Spanish exports `QUIZ_QUESTIONS` and `ROL_OPTIONS` intact for backend email rendering and existing tests):
  - `getQuizQuestions(locale: Locale = 'es'): readonly QuizQuestion[]`
  - `getRolOptions(locale: Locale = 'es'): readonly RolOption[]`
  - `buildCategories(factors, answers, entornoOtro = '', locale: Locale = 'es')`
  - `validateContactForm(values, requiresPhone, locale: Locale = 'es')`
- All 5 question titles, subtitles, options, `ROL_OPTIONS`, category names/summaries, and validation messages have exact ES and EN text matching Sections 2.1, 2.2, and 2.3 of `00-informal.md`.
- Question weights are `entorno: 0.20`, `ia_confidencial: 0.25`, `normativa_brechas: 0.20`, `horas_manuales: 0.15`, `empleados: 0.10`, plus `ROL_WEIGHT = 0.10` (total `1.00`).
- Scoring caps (`1 red <= 38`, `>=2 red <= 20`, disqualifier `= 0`), qualification threshold (`score >= 40 && !hasDisqualifier`), and impact formulas (`horasAnuales = Math.round(horasSemana * 48)`, `diasLaborablesAnuales = Math.round(horasAnuales / 8)`, `costeOportunidad = horasAnuales * 50`) remain unchanged.
- `buildCategories` removes all references to `frecuencia_fuga` and returns 4 localized categories in order:
  1. ES `Entorno corporativo` / EN `Corporate environment` → `factors.entorno.score`
  2. ES `Fuga en IA y canales externos` / EN `AI & external channel leakage` → `factors.ia_confidencial.score`
  3. ES `Cumplimiento y brechas` / EN `Compliance & breaches` → `factors.normativa_brechas.score`
  4. ES `Carga manual y escala` / EN `Manual load & scale` → `Math.round((factors.horas_manuales.score + factors.empleados.score) / 2)`
- `envSummary` and `complianceSummary` in `src/domain/quizCategoryCopy.ts` accept `locale: Locale = 'es'` and describe corporate environment controls separately from AI/external channels.
- `validateContactForm` returns localized ES/EN messages for empty `nombre`, invalid `email`, missing required `telefono`, invalid `telefono` (< 6 digits), and empty `rol`.
- `INITIAL_ANSWERS` in `src/pages/quizSubmission.ts` and `QUESTION_LABELS` in `api/_lib/quiz/quizEmailBody.ts` contain exactly the 5 active keys (no `frecuencia_fuga`).
- Every edited function stays at cyclomatic complexity `<= 6`.

## Task 3 — Rediseño visual bilingüe de `/quiz` basado en la captura de referencia de `automatizado.es`
**Files:** `src/pages/routing.ts`, `src/pages/Quiz.tsx`, `src/pages/useQuizFlow.ts`, `src/pages/Quiz.css`, `src/pages/QuizForm.css`, `src/components/quiz/QuizQuestionStep.tsx`, `src/components/quiz/QuizContactForm.tsx`, `src/components/quiz/QuizContactFields.tsx`, `src/components/quiz/QuizPhoneField.tsx`, `src/components/quiz/QuizRolField.tsx`
**Acceptance:** `specs/032-quiz-cookie-redesign/20-acceptance/AC-032-03-quiz-ui-redesign.md`

- **Canonical English URI contract (`src/pages/routing.ts`):**
  - Export `isResultPath()` returning `true` for both `/result` (canonical) and `/resultado` (legacy alias), ignoring trailing slashes.
  - Keep `isResultadoPath` exported as an alias to `isResultPath` for import compatibility.
  - Keep `/privacidad` accepted as a legacy alias in `isPrivacyPath()` (required by `src/__tests__/privacy-page.test.tsx`) and `/aviso-legal` accepted as a legacy alias in `isLegalNoticePath()` (required by `src/__tests__/AC-023-mutation-kill.test.ts`).
  - Leave serverless API routes (`api/quiz-submit.ts`, `api/quiz-noencaja.ts`, `api/admin.ts`, `api/config.ts`) unchanged.
- `useQuizFlow.ts` navigates to canonical `'/result'` (instead of `'/resultado'`), sets `document.title` based on active `locale` (`es`: `'Diagnóstico DLP y Automatización · RexiAI'`, `en`: `'DLP & Automation Diagnostic · RexiAI'`), and passes `locale` to `validateContactForm`, without resetting `stepIndex`, `answers`, `entornoOtro`, `contact`, or `errors` when switching `ES ↔ EN`.
- `Quiz.tsx` renders `<LegalPageNav showLanguageSwitcher={true} />` (or default `true`) so the `ES / EN` pill switcher sits top-right opposite the `RexiAI` brand.
- On question steps (`!flow.isContactStep`), `Quiz.tsx` renders centered `<header className="quiz-header">` above `.quiz-progress` and `.quiz-card`:
  - `.quiz-eyebrow-pill` (border `1px solid var(--color-border-200)`, `border-radius: var(--radius-full)`, dot `--color-accent`, uppercase): ES `DIAGNÓSTICO GRATUITO DE FUGA DE DATOS Y AUTOMATIZACIÓN` / EN `FREE DATA LEAKAGE & AUTOMATION DIAGNOSTIC`.
  - `<h1>` `.quiz-header__title` in two tones (first clause `--color-ink-600`, second clause `--color-ink-900` weight `700`):
    - ES: `Descubre cuánto dinero estáis perdiendo` `por fugas de datos y procesos manuales`
    - EN: `Discover how much money you are losing` `to data leaks and manual processes`
  - `<p className="quiz-header__subtitle">`:
    - ES: `5 preguntas · 1 minuto · te llevas la cifra en pantalla, en euros y con tus propios números`
    - EN: `5 questions · 1 minute · get your figure on screen, in euros and with your own numbers`
- `.quiz-progress` renders a `.quiz-progress__top` flex row (`justify-content: space-between`) above `<progress value={stepIndex + 1} max={totalSteps + 1} />`:
  - Left `.quiz-progress__label`: ES `TU DIAGNÓSTICO · Pregunta {n} de 5` / EN `YOUR DIAGNOSTIC · Question {n} of 5` (contact step: ES `TU DIAGNÓSTICO · Último paso` / EN `YOUR DIAGNOSTIC · Final step`).
  - Right `.quiz-progress__pct`: `Math.round(((stepIndex + 1) / (totalSteps + 1)) * 100)%` (`17%`, `33%`, `50%`, `67%`, `83%`, `100%`).
- `QuizQuestionStep.tsx` removes the old 6-question eyebrow, reads localized questions via `getQuizQuestions(locale)`, renders the question title as `<h2>` (single `<h1>` per page), localizes the `entorno_otro` label/placeholder/`Continuar`/`Continue` button and `← Pregunta anterior`/`← Previous question` button.
- `QuizContactForm.tsx` owns the single `<h1>` on the contact step (`.quiz-header` omitted when `flow.isContactStep`) and localizes title (`¿A dónde te mandamos el informe?` / `Where should we send your report?`), subtitle, submit button (`Ver mi informe →` / `See my report →`; submitting `Calculando informe...` / `Calculating report...`), back button (`← Volver` / `← Back`), and RGPD notice + canonical policy link (`/privacy` in both ES and EN).
- `QuizContactFields.tsx`, `QuizPhoneField.tsx`, and `QuizRolField.tsx` localize all field labels, required/optional markers, `aria-label` on the international dial code select (`Prefijo internacional` / `International dial code`), placeholder (`Selecciona una opción` / `Select an option`), and role options via `getRolOptions(locale)`.
- `Quiz.css` sets `.quiz-page` `background: var(--color-white)`, `.quiz-main` `max-width: 640px`, `.quiz-card` `background: var(--color-surface-50)` with `1px solid var(--color-border-200)` and `border-radius: var(--radius-lg)`, and `.quiz-option` `background: var(--color-white)` with `min-height: 48px`, `display: flex`, `align-items: center`, `gap: var(--space-3)`, and left circular `.quiz-option__radio` indicator (inner dot when `.quiz-option--selected` / `aria-pressed="true"`).
- No raw hexadecimal color literals (`#...`) are introduced in `Quiz.css` or `QuizForm.css`.

## Task 4 — Helper de importe en euros y `/result` 100 % bilingüe
**Files:** `src/domain/quizFormat.ts`, `src/pages/Resultado.tsx`, `src/components/quiz/ResultadoQualified.tsx`, `src/components/quiz/ResultadoNotQualified.tsx`, `src/components/quiz/ResultadoFollowUpForm.tsx`, `src/pages/Resultado.css`
**Acceptance:** `specs/032-quiz-cookie-redesign/20-acceptance/AC-032-04-resultado-coste.md`

- New pure module `src/domain/quizFormat.ts` exports `formatEuroAmount(amount: number): string`, formatting integer euro amounts with explicit `.` thousands grouping and trailing ` €` (e.g. `0` → `'0 €'`, `4800` → `'4.800 €'`, `28800` → `'28.800 €'`, never omitting the thousands separator on 4-digit amounts).
- `Resultado.tsx` renders `<LegalPageNav showLanguageSwitcher={true} />` and updates `document.title` based on `locale` (`es`: `'Resultado de tu diagnóstico · RexiAI'`, `en`: `'Your diagnostic result · RexiAI'`).
- `ResultadoQualified.tsx` derives the 4 category names and summaries dynamically in the active `locale` from stored `result.answers`, `result.entorno_otro`, and category/factor scores (calling `evaluateQuiz` / `buildCategories` cleanly) so toggling `ES ↔ EN` immediately re-renders the full report without retaking the quiz.
- `ResultadoQualified.tsx` renders all UI copy in ES and EN: risk badge (`Riesgo crítico` / `Critical risk`, `Prioridad alta` / `High priority`, `Prioridad media` / `Medium priority`), personalized `verdictHeading`, hero subtitle, categories section heading, optional VSL heading & iframe title, Cal.com section heading, promise copy (`CALENDAR_PROMISE_COPY` ES + EN equivalent), and iframe `title` (`Reservar sesión de diagnóstico en Cal.com` / `Book diagnostic session on Cal.com`).
- `ResultMetrics` renders 4 metrics in order:
  1. `formatEuroAmount(result.costeOportunidad)` (e.g. `28.800 €`) — highlighted first metric (`.resultado-metric--highlight`) with ES `coste anual estimado en tareas manuales (~{w} h/sem × 48 semanas × 50 €/h)` / EN `estimated annual cost of manual tasks (~{w} h/week × 48 weeks × 50 €/h)`.
  2. `{result.horasAnuales}` (e.g. `576`) — ES `horas manuales perdidas al año (~{w} h/sem × 48 semanas)` / EN `manual hours lost per year (~{w} h/week × 48 weeks)`.
  3. `{result.diasLaborablesAnuales}` (e.g. `72`) — ES `días laborables equivalentes` / EN `equivalent working days`.
  4. `{result.score}/100` — ES `índice de exposición` / EN `exposure score`.
- `ResultadoNotQualified.tsx` and `ResultadoFollowUpForm.tsx` localize badge, all 3 disqualification reason headings/bodies (preserving `<20 empleados` in ES and `<20 employees` in EN), practical steps title and 3 steps, follow-up heading/description, form labels/placeholder/button (`Enviar consulta` / `Send inquiry`, `Enviando...` / `Sending...`), confirmation (`role="status"`), and error (`role="alert"`).
- `VeCalendario` consent-gated tracking, optional `https:` VSL block, and pre-filled Cal.com embed remain intact; `Resultado.css` introduces no raw hex literals.

## Task 5 — Actualización de tests `AC-030-*`, nuevos tests `AC-032-*` y script E2E CDP bilingüe
**Files:** `src/__tests__/AC-030-02-scoring.test.ts`, `src/__tests__/AC-030-03-quiz-ui.test.ts`, `src/__tests__/AC-030-04-result-page.test.ts`, `src/__tests__/AC-030-05-routing-ctas.test.ts`, `src/__tests__/AC-032-cookie-banner.test.tsx`, `src/__tests__/AC-032-quiz-redesign.test.tsx`, `src/__tests__/AC-032-resultado-i18n.test.tsx`, `tests/e2e/quiz-and-cookies.e2e.ts`
**Acceptance:** `specs/032-quiz-cookie-redesign/20-acceptance/AC-032-05-e2e-verification.md`

- `AC-030-02-scoring.test.ts`, `AC-030-03-quiz-ui.test.ts`, `AC-030-04-result-page.test.ts`, and `AC-030-05-routing-ctas.test.ts` are updated to remove `frecuencia_fuga`, assert 5 questions (`Pregunta X de 5`), assert updated weights (`entorno 0.20`, `ia_confidencial 0.25`, `sum 1.0`), assert the 4 new category names, assert `Ver mi informe →` + `28.800 €`, assert canonical navigation to `/result`, and assert `isResultPath()` / `isResultadoPath()` match both `/result` and legacy `/resultado`.
- New `AC-032-*` Vitest test files cover every scenario ID in `specs/032-quiz-cookie-redesign/20-acceptance/AC-032-*.md` with the ID in the test name.
- `tests/e2e/quiz-and-cookies.e2e.ts` follows the zero-dependency plain-node CDP pattern of `tests/e2e/landing.e2e.ts` (`REXI_E2E_SITE_URL=... node tests/e2e/quiz-and-cookies.e2e.ts`) and verifies:
  - Cookie banner ES copy, canonical `/privacy` href, equal-height `"Rechazar"` (outline) / `"Aceptar"` (solid) buttons (`>= 44px`), Meta Pixel script absent before accepting, `localStorage.rexi_cookie_consent` persistence, and reopening via `"Preferencias de cookies"` in the footer.
  - `/quiz`: `LanguageSwitcher` visible, eyebrow pill, two-tone `<h1>`, subtitle `5 preguntas · 1 minuto · te llevas la cifra en pantalla, en euros y con tus propios números`, progress with `%` (`17%`..`100%`), live `ES ↔ EN` switch preserving current step & answers, completing all 5 questions + contact form via `"Ver mi informe →"`, and navigating to canonical `/result`.
  - `/result`: `28.800 €`, `576`, `72`, 4 category headings, Cal.com iframe `src`, canonical `/privacy` and `/legal` footer hrefs in both locales, live `ES ↔ EN` switch re-rendering metrics, categories, and `QuizFooter` in English and back to Spanish, plus legacy `/resultado` alias rendering.
  - No horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`) at desktop (`1280px`) and mobile (`390px`) viewports.
- `npm run lint`, `npm run test`, and `npm run build` exit `0`.

## Open questions

None — all review questions were resolved on 2026-12-27 (outline vs solid cookie buttons confirmed, `automatizado.es` light-theme reference screenshot incorporated, full ES/EN bilingual coverage adopted across `/quiz`, `/result`, and `QuizFooter`, and canonical English URIs `/`, `/quiz`, `/result`, `/privacy`, `/legal`, `/login` mandated with legacy aliases preserved in `routing.ts`).

## Acceptance scenarios

## AC-032-01 — Default Spanish banner displays updated analytics copy with confirmed outline/solid equal buttons
## AC-032-02 — English banner displays matching EN analytics copy and policy link
## AC-032-03 — Meta Pixel stays blocked before consent and after rejection, and loads only after acceptance
## AC-032-04 — Footer trigger revokes consent and reopens the banner in ES and EN
## AC-032-05 — QuizFooter is fully bilingual (links, hrefs, revocation button) and privacy disclosure stays dash-free
## AC-032-06 — QUIZ_QUESTIONS defines exactly 5 active questions with weights summing to 1.00
## AC-032-07 — `getQuizQuestions('en')` and `getRolOptions('en')` return complete English translations matching scoring metadata
## AC-032-08 — High-fit company scores 100, computes annual impact, and builds 4 localized categories
## AC-032-09 — Custom environment (`otro`) qualifies with a trimmed comment and disqualifies when blank
## AC-032-10 — Company size boundary (`menos_20` disqualifies, `20_50` qualifies)
## AC-032-11 — Red flag caps, qualification threshold, and mixed-score category mapping hold
## AC-032-12 — `validateContactForm` returns localized ES and EN error messages
## AC-032-13 — `/quiz` shows `LanguageSwitcher`, eyebrow pill, two-tone `<h1>`, exact subcopy, and `<h2>` question titles
## AC-032-14 — Progress bar shows `TU DIAGNÓSTICO · Pregunta {n} de 5` and integer `%` readout
## AC-032-15 — Live `ES ↔ EN` switch on `/quiz` translates everything without losing step or answers
## AC-032-16 — Soft-card / white-option layout, circular radio indicator, and token compliance
## AC-032-17 — Contact step renders single `<h1>`, localized fields, `Ver mi informe →` / `See my report →`, and phone gating
## AC-032-18 — Canonical English routing with legacy aliases preserved
## AC-032-19 — `formatEuroAmount` formats zero, 4-digit, and 5-digit euro amounts in Spanish style
## AC-032-20 — Qualified `/result` displays `28.800 €`, `576`, `72`, `100/100`, and 4 categories in ES
## AC-032-21 — Live `ES ↔ EN` switch on qualified `/result` re-renders report without retaking quiz
## AC-032-22 — Non-default weekly hours compute dynamic label copy in ES and EN
## AC-032-23 — `ResultadoNotQualified` and `ResultadoFollowUpForm` render fully in ES and EN while Cal.com & `VeCalendario` remain gated
## AC-032-24 — Existing AC-030 quiz tests reflect the 5-question model and canonical `/result` routing
## AC-032-25 — E2E CDP script verifies cookie banner consent gating, canonical `/privacy` href, and footer reopening
## AC-032-26 — E2E CDP script verifies `/quiz` reference layout, live `ES ↔ EN` switch, and navigation to canonical `/result`
## AC-032-27 — E2E CDP script verifies `/result` euro cost, Cal.com iframe, canonical footer hrefs, legacy `/resultado` alias, and live `ES ↔ EN` switch
## AC-032-28 — E2E CDP script confirms no horizontal overflow on desktop and mobile

## Verification

# Verification — 032-quiz-cookie-redesign

## Evidence: scenario traceability

command: bash .standards/scripts/check-scenario-traceability.sh --spec 032-quiz-cookie-redesign
exit: 1
at: 2026-12-27T14:37:24Z

Scenario IDs found: 28 live, 519 archived

PASS AC-032-01 — traced to a test
PASS AC-032-02 — traced to a test
PASS AC-032-03 — traced to a test
PASS AC-032-04 — traced to a test
PASS AC-032-05 — traced to a test
PASS AC-032-06 — traced to a test
PASS AC-032-07 — traced to a test
PASS AC-032-08 — traced to a test
PASS AC-032-09 — traced to a test
PASS AC-032-10 — traced to a test
PASS AC-032-11 — traced to a test
PASS AC-032-12 — traced to a test
PASS AC-032-13 — traced to a test
PASS AC-032-14 — traced to a test
PASS AC-032-15 — traced to a test
PASS AC-032-16 — traced to a test
PASS AC-032-17 — traced to a test
PASS AC-032-18 — traced to a test
PASS AC-032-19 — traced to a test
PASS AC-032-20 — traced to a test
PASS AC-032-21 — traced to a test
PASS AC-032-22 — traced to a test
PASS AC-032-23 — traced to a test
PASS AC-032-24 — traced to a test
PASS AC-032-25 — traced to a test
PASS AC-032-26 — traced to a test
PASS AC-032-27 — traced to a test
PASS AC-032-28 — traced to a test

FAIL AC-030-26 — referenced in a test but no matching scenario heading exists in  docs/changes/030-*.md for archived spec 030. Stale ID after a rename, or a typo.

✘ Scenario traceability check: 1 violation(s).

Note: All 28 live scenarios for spec `032-quiz-cookie-redesign` (`AC-032-01`..`AC-032-28`) passed traceability. The single violation (`AC-030-26`) is pre-existing in `src/__tests__/AC-030-05-routing-ctas.test.ts:98` against archived `docs/changes/030-*.md` and out of scope for spec 032.

## Evidence: full test suite

command: npm test
exit: 0
at: 2026-12-27T14:37:12Z

SUMMARY: mode=run exit=0 signal=1 log_lines=229 log=/tmp/pipeline/032-quiz-cookie-redesign-builder-test.log
 Test Files  76 passed (76)
      Tests  405 passed (405)
   Duration  13.87s
full log: §Raw log: full test suite

## Evidence: complexity gate

command: npm run lint
exit: 0
at: 2026-12-27T14:37:24Z

> rexiai-website@0.0.0 lint
> eslint .

/home/dbueno/projects/rexiAI/src/__tests__/AC-031-03-login-logout.test.ts
  3:1  warning  `../../api/admin` import should occur after import of `../../api/_lib/admin/logout`  import/order
/home/dbueno/projects/rexiAI/src/__tests__/AC-031-05-session-config.test.ts
  3:1  warning  `../../api/admin` import should occur after import of `../../api/_lib/admin/session`  import/order
/home/dbueno/projects/rexiAI/src/__tests__/AC-031-10-ad-metrics.test.ts
  8:1  warning  `../domain/adminSession` import should occur before import of `../domain/adNoteValidation`  import/order
/home/dbueno/projects/rexiAI/src/components/admin/AdNoteForm.tsx
  11:1  warning  `./adFieldConfigs` import should occur before import of `./AdFieldGroup`  import/order
/home/dbueno/projects/rexiAI/src/components/admin/adminApi.ts
  2:1  warning  `../../domain/adminWeek` type import should occur before type import of `../../domain/adTypes`  import/order
/home/dbueno/projects/rexiAI/src/pages/Login.tsx
  5:1  warning  `../components/admin/adminApi` import should occur before import of `../components/admin/AdminTabs`  import/order
/home/dbueno/projects/rexiAI/tests/e2e/landing.e2e.ts
   27:3  warning  Unexpected console statement  no-console
   32:5  warning  Unexpected console statement  no-console
  381:5  warning  Unexpected console statement  no-console
  398:3  warning  Unexpected console statement  no-console
/home/dbueno/projects/rexiAI/tests/e2e/quiz-and-cookies.e2e.ts
   19:3  warning  Unexpected console statement  no-console
   24:5  warning  Unexpected console statement  no-console
  320:5  warning  Unexpected console statement  no-console
  336:3  warning  Unexpected console statement  no-console

✖ 14 problems (0 errors, 14 warnings)
  0 errors and 6 warnings potentially fixable with the `--fix` option.

## Evidence: design-principles gate

command: bash .standards/scripts/check-code-principles.sh -BaseRef main
exit: 0
at: 2026-12-27T14:37:24Z

Checking design principles in: . (tier: production)

--- DRY ---
WARN Possible duplication (2x identical 4-line block, first at ./src/domain/quizQuestionsDataA.ts:68): }, /], /}, /flag: 'orange',

--- YAGNI ---

--- SOLID ---
PASS SOLID-SRP (css): no oversized files
PASS SOLID-OCP (node): no large type-dispatch chains
PASS SOLID-LSP (node): no heavy instanceof dispatch
PASS SOLID-ISP (node): no fat interfaces
PASS SOLID-DIP (java): no domain→infrastructure imports
PASS SOLID-DIP (go): no domain→infrastructure imports
PASS SOLID-DIP (node): no domain→infrastructure imports
PASS SOLID-DIP (python): no domain→infrastructure imports
PASS SOLID-DIP (rust): no domain→infrastructure imports

--- Component-per-file ---
PASS Component-per-file: no violations

--- Property tests ---
PASS Property tests (node): fast-check in use

--- Comments ---

--- Naming ---

--- Null discipline ---
WARN Null-discipline: return null (./src/pages/Resultado.tsx:82)
WARN Null-discipline: return null (./src/pages/routing.ts:42)
WARN Null-discipline: return null (./src/pages/routing.ts:46)
WARN Null-discipline: return null (./src/domain/quizScoringReport.ts:52)
WARN Null-discipline: return null (./src/domain/quizValidation.ts:104)
WARN Null-discipline: return null (./src/domain/quizValidation.ts:110)
WARN Null-discipline: return null (./src/components/quiz/QuizRolField.tsx:36)
WARN Null-discipline: return null (./src/components/CookieConsentBanner.tsx:87)

---------------------------------------------
✔ Design-principles check: 0 FAIL(s), 9 WARN(s).
  WARNs are review hints — verify each before merging.

## Evidence: scenario-to-behavior spot check

command: REXI_E2E_SITE_URL=http://127.0.0.1:4173 node tests/e2e/quiz-and-cookies.e2e.ts
exit: 0
at: 2026-12-27T14:37:19Z

2026-12-27T14:37:16.266Z [e2e:quiz-and-cookies] ok: AC-032-25: banner link is /privacy (got /privacy)
2026-12-27T14:37:16.266Z [e2e:quiz-and-cookies] ok: AC-032-25: buttons >= 44px
2026-12-27T14:37:16.266Z [e2e:quiz-and-cookies] ok: AC-032-25: Meta Pixel absent before consent
2026-12-27T14:37:16.523Z [e2e:quiz-and-cookies] ok: AC-032-28: no horizontal overflow on / with banner at 1280px (1265/1280)
2026-12-27T14:37:16.785Z [e2e:quiz-and-cookies] ok: AC-032-28: no horizontal overflow on / with banner at 390px (375/390)
2026-12-27T14:37:17.049Z [e2e:quiz-and-cookies] ok: AC-032-25: consent persisted as accepted
2026-12-27T14:37:17.053Z [e2e:quiz-and-cookies] ok: AC-032-25 footer reopens cookie banner
2026-12-27T14:37:17.568Z [e2e:quiz-and-cookies] ok: AC-032-28: no horizontal overflow on /quiz at 1280px (1265/1280)
2026-12-27T14:37:17.826Z [e2e:quiz-and-cookies] ok: AC-032-28: no horizontal overflow on /quiz at 390px (375/390)
2026-12-27T14:37:18.084Z [e2e:quiz-and-cookies] ok: AC-032-26: quiz subtitle present
2026-12-27T14:37:18.086Z [e2e:quiz-and-cookies] ok: AC-032-26: initial progress is 17%
2026-12-27T14:37:18.690Z [e2e:quiz-and-cookies] ok: AC-032-26 navigated to /result
2026-12-27T14:37:18.949Z [e2e:quiz-and-cookies] ok: AC-032-28: no horizontal overflow on /result at 1280px (1265/1280)
2026-12-27T14:37:19.237Z [e2e:quiz-and-cookies] ok: AC-032-28: no horizontal overflow on /result at 390px (375/390)
2026-12-27T14:37:19.494Z [e2e:quiz-and-cookies] ok: AC-032-27: ES result shows 28.800 €
2026-12-27T14:37:19.494Z [e2e:quiz-and-cookies] ok: AC-032-27: ES result shows 576
2026-12-27T14:37:19.494Z [e2e:quiz-and-cookies] ok: AC-032-27: ES result shows 72
2026-12-27T14:37:19.495Z [e2e:quiz-and-cookies] ok: AC-032-27: ES result shows Entorno corporativo
2026-12-27T14:37:19.495Z [e2e:quiz-and-cookies] ok: AC-032-27: ES result shows Carga manual y escala
2026-12-27T14:37:19.496Z [e2e:quiz-and-cookies] ok: AC-032-27: Cal.com iframe present
2026-12-27T14:37:19.512Z [e2e:quiz-and-cookies] ok: AC-032-27: EN categories rendered
2026-12-27T14:37:19.512Z [e2e:quiz-and-cookies] ok: AC-032-27: EN QuizFooter rendered
2026-12-27T14:37:19.787Z [e2e:quiz-and-cookies] ok: AC-032-27 legacy /resultado alias renders
2026-12-27T14:37:19.787Z [e2e:quiz-and-cookies] AC-032-25…28 PASSED

No unaccounted behavior found in the diff.

## Raw log: full test suite

command: npm test
exit: 0
at: 2026-12-27T14:37:12Z

 ✓ src/__tests__/AC-027-privacy-analytics-disclosure.test.ts (2 tests) 4ms
 ✓ src/__tests__/AC-027-security-headers.test.ts (3 tests) 5ms
 ✓ src/__tests__/config-api.test.ts (3 tests) 6ms
 ✓ src/__tests__/AC-023-static-html.test.ts (2 tests) 4ms
 ✓ src/__tests__/api-function-budget.test.ts (3 tests) 4ms

 Test Files  76 passed (76)
      Tests  405 passed (405)
   Start at  15:36:58
   Duration  13.87s (environment 59%, tests 26%, setup 7%, import 5%, transform 2%, worker 1%)

Full raw log retained at `/tmp/pipeline/032-quiz-cookie-redesign-builder-test.log` (229 lines).

## Quality gates

# Builder Report — 032-quiz-cookie-redesign

## Summary
Implemented all 5 tasks of `032-quiz-cookie-redesign` end-to-end on branch `spec/032-quiz-cookie-redesign`:
1. **Task 1 — Cookie consent banner (ES/EN) & bilingual footer revocation:** Updated exact ES/EN analytics copy with canonical `/privacy` href, confirmed outline/solid equal-height buttons (`>= 44px`), consent-gated `loadMetaPixel()`, added `footer.cookiePreferences` to `es`/`en` support locales, and wired `clearCookieConsent()` via shared `FooterLegalLinks` on both `Footer` and `QuizFooter` (preserving 2 `a.footer__link` anchors in `Footer`).
2. **Task 2 — 5-question quiz domain, weights 1.00, 4 categories & ES/EN i18n:** Removed `frecuencia_fuga` from `QuestionId`, `QUIZ_QUESTIONS`, `INITIAL_ANSWERS`, and `QUESTION_LABELS`; updated weights (`0.20 + 0.25 + 0.20 + 0.15 + 0.10 + 0.10 = 1.00`); added `src/i18n/quizQuestionsEn.ts`, `getQuizQuestions(locale)`, `getRolOptions(locale)`, localized `buildCategories`, `envSummary`, `complianceSummary`, and `validateContactForm`.
3. **Task 3 — Bilingual `/quiz` redesign & canonical `/result` routing:** Modeled on the light-theme `automatizado.es` reference using RexiAI tokens (`QuizHeader.css` + `Quiz.css`, zero raw hex literals). Added `LanguageSwitcher`, eyebrow pill, two-tone `<h1>`, `<h2>` question titles, `%` progress bar (`17%`..`100%`), circular radio indicators, localized contact step (`Ver mi informe →` / `See my report →`), and canonical `/result` navigation with legacy `/resultado`, `/privacidad`, and `/aviso-legal` aliases retained in `routing.ts`.
4. **Task 4 — Euro formatter & bilingual `/result`:** Added `src/domain/quizFormat.ts` (`formatEuroAmount`), `src/i18n/resultCopy.ts`, `src/i18n/resultNotQualifiedCopy.ts`, and `src/components/quiz/ResultadoMetrics.tsx`. Re-derives localized categories dynamically from stored answers on live `ES ↔ EN` switch, highlights `28.800 €` as first metric, localizes `ResultadoNotQualified` and `ResultadoFollowUpForm`, and keeps `VeCalendario` consent-gated.
5. **Task 5 — Regression updates, `AC-032-*` suite & CDP E2E:** Updated `AC-030-02..05`, added `AC-032-cookie-banner.test.ts`, `AC-032-quiz-domain.test.ts`, `AC-032-quiz-redesign.test.ts`, `AC-032-resultado-i18n.test.ts`, `AC-032-e2e-verification.test.ts`, and zero-dependency CDP script `tests/e2e/quiz-and-cookies.e2e.ts`.

## Complexity & Principles Summary
- ESLint `complexity` (max `6` per function): **0 errors** (14 pre-existing/E2E warnings only).
- `check-code-principles.sh -BaseRef main`: **0 FAIL(s), 9 WARN(s)** (all SOLID, component-per-file, and property-test checks passed; `DRY` and `Null-discipline` WARNs are non-blocking review hints).
- `principles-budget.sh --strict`: **exit 0** — no OVER file grown (`src/content/privacy.ts` untouched at `386/150`). Notable NEAR files within budget: `src/i18n/locales/en/support.ts` (`150/150`), `src/domain/quizCategoryCopy.ts` (`149/150`), `src/components/quiz/ResultadoQualified.tsx` (`148/150`), `src/i18n/locales/es/support.ts` (`146/150`), `src/pages/Resultado.css` (`163/200`).
- Zero raw hex literals in `CookieConsentBanner.css`, `Quiz.css`, `QuizHeader.css`, `QuizForm.css`, and `Resultado.css`.

## Gate Results

| Gate ID | Script / Command | Exit | At (UTC) | Status |
|---|---|---|---|---|
| `traceability` | `bash .standards/scripts/check-scenario-traceability.sh --spec 032-quiz-cookie-redesign` | `1` | `2026-12-27T14:37:24Z` | 28/28 `AC-032-*` PASS; 1 pre-existing archived FAIL (`AC-030-26`) |
| `complexity-and-principles` | `bash .standards/scripts/check-code-principles.sh -BaseRef main` | `0` | `2026-12-27T14:37:24Z` | PASS (0 FAIL, 9 WARN) |
| `secrets` | `bash .standards/scripts/check-no-hardcoded-secrets.sh` | `0` | `2026-12-27T14:37:24Z` | PASS |
| `principles-budget` | `bash .standards/scripts/principles-budget.sh --strict` | `0` | `2026-12-27T14:36:55Z` | PASS |
| `lint` | `npm run lint` | `0` | `2026-12-27T14:37:24Z` | PASS (0 errors, 14 warnings) |
| `format` | `npm run format:check` | `0` | `2026-12-27T14:36:55Z` | PASS |
| `build` | `npm run build` | `0` | `2026-12-27T14:36:55Z` | PASS |
| `e2e` | `REXI_E2E_SITE_URL=http://127.0.0.1:4173 node tests/e2e/quiz-and-cookies.e2e.ts` | `0` | `2026-12-27T14:37:19Z` | PASS (`AC-032-25…28 PASSED`) |

## Final Test Status
```
command: npm test
exit: 0
at: 2026-12-27T14:37:12Z
Test Files  76 passed (76)
Tests       405 passed (405)
```

## Final Audit Resolution
- **Incomplete:** All 5 tasks complete. Pre-existing `AC-030-26` traceability failure on archived spec 030 is documented as out-of-scope (do not alter archived `docs/changes/030-*.md` inside spec 032).
- **Assumed without checking:** Budget limits verified mechanically (`principles-budget.sh --strict` exit 0); `00-informal.md` information barrier strictly respected.
- **Not exercised:** Mutation testing (`scripts/run-mutation.sh --evidence`) awaits Stage 5a; live external APIs (`/api/quiz-submit`, `/api/quiz-noencaja`, Resend, Meta CAPI) covered by unit tests only.

## Remediation Record
- Phase 1 (local gates / in-pass fixes): 3 local refinements resolved within budget:
  1. `Quiz.css` split into `QuizHeader.css` + `Quiz.css` so `principles-budget.sh --strict` passes (`attempt 1`).
  2. `buildCategories` complexity lowered to `<= 6` via `readAnswer` helper; `AC-032-cookie-banner.test.ts` mock return typed to `true`; `AC-032-*.test.tsx` renamed to `.test.ts` for traceability scanner (`attempt 1`).
  3. Extracted `FooterLegalLinks`, `renderTextField`, `RolError`, and `SubmitQuizContext` to clear 6 `KISS_LINES` + 1 parameter-count finding in `check-code-principles.sh -BaseRef main` (`attempt 2`).
- Phase 2 (CI): `none`
- Phase 3 (deploy): `none`

## Mutation testing

command: .standards/scripts/run-mutation.sh --tier mvp --risk standard --evidence specs/032-quiz-cookie-redesign/30-report.md
exit: 0
at: 2026-12-27T14:39:06Z
score_covered: n/a
score_including_no_coverage: n/a
threshold: 80
verdict: SKIP
reason: skipped (tier: mvp)

## 15-design.md

# Design Spec: 032-quiz-cookie-redesign

## Design Read
A crisp, light-theme bilingual B2B diagnostic funnel modeled on the uploaded `automatizado.es` reference — pairing an eyebrow pill, two-tone headline, `%` progress bar, soft card container, and white radio options — that turns hidden manual-work and leak costs into a concrete euro figure in under one minute while keeping cookie consent calm and transparent.

## Dial Values
- DESIGN_VARIANCE: 3 — Centered single-column funnel matching the uploaded `automatizado.es` light-theme reference, adapted strictly to RexiAI steel-navy tokens for zero-friction conversion.
- MOTION_INTENSITY: 2 — Subtle 150ms border/background transitions on option hover/selection and smooth progress fill; static elsewhere and strictly gated by `prefers-reduced-motion: reduce`.
- VISUAL_DENSITY: 4 — Spacious `--color-white` page canvas with one focused `--color-surface-50` question card (`max-width: 640px`) per step on `/quiz`; crisp 4-metric hero and 2×2 category grid on `/result`; compact bottom cookie banner.

## Design System / Foundation
Existing RexiAI light steel-navy B2B token system defined in `src/index.css` (custom CSS with semantic tokens, no external UI kit or CSS framework added, zero raw hex literals in new CSS).

## Global Tokens
- Font: `Geist, system-ui, -apple-system, sans-serif` (weights 400, 500, 600, 700); `Geist Mono` only where already used.
- Accent color: `#0f3d5e` (`--color-accent` deep steel-navy; hover `--color-accent-hover`, tint `--color-accent-tint`, border `--color-accent-border`).
- Neutral base: Slate/zinc scale (`--color-ink-900`, `--color-ink-700`, `--color-ink-600`, `--color-ink-500`, `--color-border-200`, `--color-surface-50`, `--color-white`).
- Corner-radius system: Soft structured radii (`--radius-sm: 6px` inputs, `--radius-md: 8px` buttons/options/metrics, `--radius-lg: 12px` cards/banner, `--radius-full: 9999px` eyebrow pill, progress bar, radio dot, pills).
- Theme: `light` (locked; no dark-mode inversion).
- Icon library: None required (CSS geometric dot and radio circle indicator, plain unicode arrow `→` / `←`).

## Design Laws

| Task | Law | Applies to | Concrete consequence | How a reviewer checks it |
|---|---|---|---|---|
| 1 | Fitts's Law | Cookie banner `"Rechazar"` / `"Aceptar"` and footer `"Preferencias de cookies"` | Both banner buttons sit side-by-side with `min-height: 44px`, identical padding (`--space-3` / `--space-6`), `font-size: var(--text-sm2)`, `font-weight: 600`, and `gap: var(--space-3)`; footer trigger inherits `.footer__link` `min-height: 44px` | Inspect computed box height, font, padding, and gap in DOM/browser at `1280px` and `390px` |
| 1 | Hick's Law | First-layer cookie banner | Exactly two equal-layer choices (`Rechazar` outline / `Aceptar` solid) plus one policy link (`/privacy`); technical breakdown stays on the second layer (`/privacy`) | Count interactive controls inside `.cookie-banner` (`<= 3`: link + 2 buttons) and confirm `href="/privacy"` in ES and EN |
| 1 | Jakob's Law | Bottom floating consent banner + bilingual footer trigger | Standard bottom-anchored cookie bar and footer `"Preferencias de cookies"` / `"Cookie preferences"` revocation button recognized by EU users | Check CSS `position: fixed; bottom: var(--space-4)` and button presence in `footer.footer` on both landing and quiz/result pages |
| 1 | Doherty Threshold | Banner decision click | `saveCookieConsent()` updates React state synchronously and unmounts the banner immediately on click (<100ms), never waiting for script load | Click `"Aceptar"` or `"Rechazar"` in browser/jsdom and verify banner disappears in same frame |
| 1 | Tesler's Law | Cookie disclosure | Legal detail (Meta Pixel processor, Vercel Web Analytics art. 6.1.f) stays in `/privacy` rather than crowding the first-layer banner | Confirm banner body matches the 2-sentence copy in `00-informal.md` and `analyticsDisclosure.ts` is untouched |
| 1 | Gestalt (Common Region) | Cookie banner container | White surface, `--color-border-200` border, `--radius-lg`, and soft shadow separate the consent bar cleanly from page content | Inspect `.cookie-banner` computed border, background, and box-shadow |
| 1 | Miller's Law | Cookie banner copy | Title (1 line) + 2-sentence body + 1 action row (3 concise visual chunks) | Read banner layout visually; confirm no dense lists or tables on first layer |
| 3 | Fitts's Law | `.quiz-option` cards, contact CTA & `ES / EN` switcher | Full-width white option cards (`min-height: 48px`, `padding: var(--space-4)`, `gap: var(--space-3)`), primary submit `min-height: 44px`, and pill `LanguageSwitcher` in `LegalPageNav` | Measure option, CTA, and switcher boxes at `1280px` and `390px` |
| 3 | Hick's Law | Question step cards | One question per screen with exactly 4 mutually exclusive white options on the soft `--color-surface-50` card | Verify `getQuizQuestions(locale)` options length = 4 and only 1 `.quiz-card` renders per step |
| 3 | Miller's Law | Quiz funnel length | 5 questions + 1 contact step (`6` progress steps total) | Confirm `TU DIAGNÓSTICO · Pregunta 1 de 5`..`5 de 5` and `<progress max={6}>` |
| 3 | Jakob's Law | Radio-circle option buttons, top `ES / EN` pill & stepper | Familiar left circular radio indicator (`.quiz-option__radio`) fills when `aria-pressed="true"`; top bar matches landing `RexiAI` + `ES / EN` pill | Inspect `.quiz-option__radio` unselected vs `.quiz-option--selected` and `LegalPageNav` |
| 3 | Goal-Gradient / Zeigarnik | Progress row with `%` readout | Thin continuous `<progress>` bar paired with `TU DIAGNÓSTICO · Pregunta {n} de 5` (left) and `{pct}%` (right: `17%`→`33%`→`50%`→`67%`→`83%`→`100%`) | Step through quiz and verify label, `value`, `max=6`, and percentage string match |
| 3 | Doherty Threshold | Option advance & live `ES ↔ EN` switch | Non-`otro` option advances synchronously (<50ms); toggling `ES ↔ EN` re-renders copy immediately while preserving step and answers | Click option and toggle `ES ↔ EN` mid-quiz; verify state persists and UI updates instantaneously |
| 3 | Tesler's Law | Custom environment input & optional phone | `entorno_otro` text field reveals only when `"Otro entorno"` / `"Other environment"` is selected; phone requirement is derived automatically from qualification | Select `m365` vs `otro`; compare qualified vs `<20` phone validation in ES and EN |
| 3 | Gestalt (Proximity, Figure-Ground & Common Region) | White page + soft card + white option cards | Two-layer surface contrast (`--color-white` page → `--color-surface-50` card → `--color-white` options) groups question content cleanly without heavy shadows | Check computed background colors on `.quiz-page`, `.quiz-card`, and `.quiz-option` |
| 4 | Von Restorff & Peak-End | First metric on `/result` (`28.800 €`) | Annual euro cost sits first in `ResultMetrics` with accent highlight (`.resultado-metric--highlight` using `--color-accent-tint` / `--color-accent-border`), bold `--color-accent` numeral | Inspect `ResultMetrics` DOM order and visual distinction on `/result` |
| 4 | Miller's Law | `/result` metrics & categories | 4 crisp metrics (`€`, `horas`, `días`, `score/100`) and 4 localized exposure categories in responsive grid | Count metric cards (4) and category cards (4) in `ResultadoQualified` |
| 4 | Fitts's Law | `/result` calendar embed | Cal.com booking iframe renders full-width inside `.resultado-card` without horizontal overflow | Check `scrollWidth <= innerWidth` on desktop (`1280px`) and mobile (`390px`) |
| 4 | Jakob's Law | Spanish euro currency formatting & bilingual chrome | Formats euros with `.` thousands separator and trailing `€` (`4.800 €`, `28.800 €`); top `ES / EN` pill and canonical English URIs (`/quiz`, `/result`, `/privacy`, `/legal`) stay consistent across both locales | Verify `formatEuroAmount` unit tests, anchor `href`s, and toggle `ES ↔ EN` on `/result` |
| 4 | Hick's Law | Qualified `/result` flow | Linear vertical stack: verdict + 4 metrics → 4 categories → optional VSL → Cal.com booking | Confirm no competing secondary CTA buttons above the calendar embed |
| 4 | Doherty Threshold | `/result` load & language toggle | Reads precomputed result synchronously from `localStorage.diag_result` and re-derives localized category copy synchronously on `ES ↔ EN` switch | Verify `28.800 €`, `576`, `72`, and 4 localized categories render without reload/spinner |
| 4 | Tesler's Law | Impact formula transparency | Displays formula breakdown (`~{w} h/sem × 48 semanas × 50 €/h` / `~{w} h/week × 48 weeks × 50 €/h`) under the euro figure | Read metric label text in ES and EN on `/result` |
| 4 | Gestalt (Proximity) | Hours & workdays pair | Adjacent `576` and `72` metric tiles sit side-by-side inside the same grid with matching neutral surface | Inspect `ResultMetrics` grid layout at `1280px` and `390px` |

**Deliberate violations** (reason + compensating control):
- **Cookie banner fill contrast (`Rechazar` outline vs `Aceptar` solid accent):** Explicitly confirmed by the human reviewer to align with RexiAI's primary/secondary button hierarchy — compensated by placing both buttons side-by-side on the first layer with identical `min-height: 44px`, padding, font size, font weight, and clear `--color-accent-border` + `--color-accent` outline styling.

**Judged inapplicable for this spec** (so omissions are visible):
- **Serial Position** — The 5 quiz questions follow a logical qualification progression rather than a free-recall menu.
- **Parkinson's / Flow** — No countdown timers, blocking modals, or interruptive animations exist inside the 1-minute quiz.
- **Aesthetic-Usability** — Referenced only as hygiene; never used to excuse missing touch targets, heading hierarchy, or consent parity.
- **Choice Overload** — Only 4 options per question and 2 cookie actions; already governed by Hick's Law.
- **Pareto / Occam** — Scope is already constrained to 5 questions, 4 clean metrics, and existing i18n context.

## Per-Task Directives

### Task 1: Banner de cookies (ES/EN) y revocación bilingüe desde el pie de página
- Layout: Fixed bottom centered bar (`max-width: 720px`, `right/bottom/left: var(--space-4)`) with vertical stack: title, body with inline privacy link, right-aligned wrapping action row (`.cookie-banner__actions`). Footer revocation sits inline alongside legal links on both `Footer` and `QuizFooter`.
- Components: `CookieConsentBanner` (`<aside role="region">`), `ConsentBannerActions` (outline reject + solid accept `<button type="button">`), `.footer__link--btn` button inside `Footer` and `QuizFooter` (both reading `useI18n()`).
- Typography: Title `--text-base` / `600` / `--color-ink-900`; body `--text-sm` / `400` / `--color-ink-600`; buttons `--text-sm2` / `600`.
- Motion: Static (immediate mount/unmount on consent change).
- A11y: `role="region"` with localized `aria-label`; `min-height: 44px` on both banner buttons and footer buttons; inherits global `:focus-visible` `2px solid var(--color-accent)` outline; light theme contrast `>= 4.5:1`.
- Anti-patterns to avoid: Hiding `"Rechazar"` behind a second layer or styling it as a muted text link; introducing raw hex literals in `CookieConsentBanner.css`; changing `a.footer__link` count in `Footer.tsx` (keep 2 `<a>` + 1 `<button>`).
- Watch items (Coder must check): Ensure `CookieConsentBanner.css` stays free of raw `#...` hex literals (use `rgba(...)` or `color-mix(...)`); ensure `analyticsDisclosure.ts` stays dash-free (`–`/`—`); verify `QuizFooter` and `CookieConsentBanner` keep canonical English `href`s (`/privacy`, `/legal`) in both `es` and `en` locales while translating visible labels.

### Task 3: Rediseño visual bilingüe de `/quiz` basado en la captura de referencia de `automatizado.es`
- Layout: White page (`.quiz-page`, `background: var(--color-white)`), `LegalPageNav` top bar (`showLanguageSwitcher={true}`), centered single-column funnel (`.quiz-main`, `max-width: 640px`, responsive padding on `<= 640px`). Sequence on question steps:
  1. Centered `.quiz-header`: `.quiz-eyebrow-pill` (border `--color-border-200`, pill radius, small circular `--color-accent` dot + uppercase text) → two-tone `<h1>` (`--color-ink-600` opening clause + `--color-ink-900` weight `700` closing clause) → `.quiz-header__subtitle`.
  2. `.quiz-progress`: `.quiz-progress__top` flex `space-between` row (left label + right `%` readout) over thin continuous `<progress>` bar.
  3. Soft `.quiz-card` (`background: var(--color-surface-50)`, `border: 1px solid var(--color-border-200)`, `border-radius: var(--radius-lg)`).
  Inside `.quiz-card`: `<h2>` question title, subtitle, vertical stack of white `.quiz-option` cards (`background: var(--color-white)`, left circular `.quiz-option__radio` + inner dot when active), conditional `.quiz-custom-env`, back button.
  On contact step: omit `.quiz-header`, keep `.quiz-progress` (`100%`), render single `<h1>` (`¿A dónde te mandamos el informe?` / `Where should we send your report?`), form fields, `Ver mi informe →` / `See my report →`, and RGPD notice.
- Components: `LegalPageNav` (with `LanguageSwitcher`), `QuizHeader` (inline in `Quiz.tsx`), `QuizQuestionStep`, `QuizContactForm`, `QuizContactFields`, `QuizPhoneField`, `QuizRolField`.
- Typography: `.quiz-eyebrow-pill` `--text-xs` / `600` / `letter-spacing: 0.05em` / uppercase; `.quiz-header__title` `clamp(1.625rem, 4vw, 2.25rem)` / `line-height: 1.2` / `letter-spacing: -0.02em` (first span `font-weight: 500; color: var(--color-ink-600)`, second span `font-weight: 700; color: var(--color-ink-900)`); `.quiz-header__subtitle` `--text-sm2` / `--color-ink-600`; `.quiz-progress__label` & `.quiz-progress__pct` `--text-xs` / `600`; card `<h2>` `--text-xl` / `600`; option `--text-base` / `500`.
- Motion: 150ms `ease` border-color and background-color transitions on `.quiz-option`, respected by global `@media (prefers-reduced-motion: reduce)` in `controls-motion.css`.
- A11y: Exactly one `<h1>` per step; `aria-pressed` on each `.quiz-option`; `.quiz-option__radio` `aria-hidden="true"`; localized `aria-label` on international phone prefix select; `min-height: 48px` on options and `44px` on buttons/inputs; check horizontal overflow at `390px`.
- Anti-patterns to avoid: Replicating `automatizado.es` dark/brand hex colors instead of `src/index.css` tokens; keeping `showLanguageSwitcher={false}` on `/quiz`; losing quiz step or typed answers on `ES ↔ EN` toggle; nesting two `<h1>` elements on question steps.
- Watch items (Coder must check): Check long ES/EN eyebrow pill text wraps neatly inside `390px` mobile width without overflowing; keep `.quiz-option__radio` `flex-shrink: 0` so multi-line option labels never squash the circle; check `LanguageSwitcher` `.lang-btn` touch target and focus ring on narrow screens.

### Task 4: Helper de importe en euros y `/result` 100 % bilingüe
- Layout: Existing `.resultado-stack` (`max-width: 920px`) with `LegalPageNav` (`showLanguageSwitcher={true}`). Inside `.resultado-hero`, `ResultMetrics` uses a responsive CSS grid (`repeat(auto-fit, minmax(180px, 1fr))`) with 4 tiles: highlighted euro cost (`.resultado-metric--highlight`, `--color-accent-tint` + `--color-accent-border`), annual hours, equivalent workdays, and exposure score.
- Components: `formatEuroAmount` (`src/domain/quizFormat.ts`), `Resultado` (`useI18n()` + `LegalPageNav`), `ResultadoQualified`, `ResultadoNotQualified`, `ResultadoFollowUpForm`.
- Typography: Metric values `--text-3xl` / `700` / `--color-accent` (`font-variant-numeric: tabular-nums`); labels `--text-sm` / `--color-ink-600`.
- Motion: Static.
- A11y: Contrast `>= 4.5:1` on `--color-accent` over `--color-accent-tint`; localized iframe `title` on Cal.com and optional VSL; localized `role="status"` and `role="alert"` messages on follow-up form.
- Anti-patterns to avoid: Hardcoding `12 h/sem` in euro/hours labels instead of computing from `result.horasAnuales / 48`; omitting `.` thousands separator on 4-digit euro values (`4800 €`); serving stale Spanish category strings when `locale === 'en'`; introducing raw hex colors in `Resultado.css`.
- Watch items (Coder must check): Verify `28.800 €` fits on one line in `.resultado-metric` at `1280px` and `390px`; verify `ResultadoQualified` re-computes localized category titles/summaries when `locale` toggles without mutating `localStorage.diag_result`.

## Out-of-scope tasks
- **Task 2 (`src/domain/quizTypes.ts`, `quizQuestionsDataA.ts`, `quizQuestionsDataB.ts`, `quizQuestions.ts`, `quizScoring.ts`, `quizScoringFactors.ts`, `quizScoringReport.ts`, `quizCategoryCopy.ts`, `quizValidation.ts`, `quizSubmission.ts`, `api/_lib/quiz/quizEmailBody.ts`)**: Pure domain/scoring/validation/email logic with no visual surface.
- **Task 5 (`src/__tests__/*`, `tests/e2e/quiz-and-cookies.e2e.ts`)**: Automated unit, integration, and CDP E2E tests with no visual surface.

## 32-final-audit.md

# Final Audit — 032-quiz-cookie-redesign

## Incomplete
- None for spec 032 tasks 1 through 5: all 5 tasks implemented, tested (76 test files / 405 tests green), built cleanly, and verified via live headless Chrome CDP E2E (`AC-032-25…28 PASSED`).
- **Pre-existing out-of-scope gate finding:** `check-scenario-traceability.sh --spec 032-quiz-cookie-redesign` exits `1` solely because of pre-existing archived test ID `AC-030-26` in `src/__tests__/AC-030-05-routing-ctas.test.ts:98` (no matching heading in `docs/changes/030-*.md`). All 28 live `AC-032-01`..`AC-032-28` scenarios report `PASS`. Left untouched per stop-and-ask rule on out-of-scope findings (recommended follow-up: clean up or document `AC-030-26` in a separate chore spec).

## Assumed without checking
- `src/i18n/locales/en/support.ts` reached `150/150` (`headroom=0`) and `src/domain/quizCategoryCopy.ts` reached `149/150` (`headroom=1`). Both pass `.standards/scripts/principles-budget.sh --strict` with exit `0`; verified mechanically.
- English copy translations in `src/i18n/quizQuestionsEn.ts`, `src/i18n/quizCopy.ts`, `src/i18n/resultCopy.ts`, and `src/i18n/resultNotQualifiedCopy.ts` were authored strictly from `10-tasks.md`, `15-design.md`, and `20-acceptance/AC-032-*.md` while observing the `00-informal.md` information barrier.
- Exact `en` decimal formatting on non-default weekly hours uses dot (`~7.5 h/week`), matching `AC-032-22`.

## Not exercised
- **Mutation testing (`scripts/run-mutation.sh --evidence`)** — owned by Stage 5a; not run by the Builder.
- **Live external endpoints (`/api/quiz-submit`, `/api/quiz-noencaja`, Resend, Meta CAPI)** — not exercised in live browser preview (unit tests cover serverless handlers; E2E script verifies client flow, `localStorage`, and canonical `/result` rendering).
- **Pre-existing ESLint warnings (10 warnings on `import/order` / `no-console` in unrelated files, plus 4 `no-console` warnings in `tests/e2e/quiz-and-cookies.e2e.ts` matching `tests/e2e/landing.e2e.ts`)** — zero ESLint errors.
- **Git commit / push / draft PR** — owned by `scripts/open-spec-pr.sh`; not executed by the Builder.

## 40-deploy.md

# Deploy evidence

Deploy URL: https://rexi-ai-git-spec-032-quiz-c-be3fcf-danielbueno76-4270s-projects.vercel.app
Build status: pass
Health check: pass (HTTP 200)
E2E: pass
Verdict: PASS
Checked at: 2026-12-27T14:41:10Z
