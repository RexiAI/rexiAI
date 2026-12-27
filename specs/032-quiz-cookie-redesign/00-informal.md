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
