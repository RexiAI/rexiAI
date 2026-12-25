# Spec 030 — Funnel de diagnóstico (Quiz → Resultado) para RexiAI

## Contexto y objetivo
Añadir un funnel de diagnóstico gratuito (`/quiz` y `/resultado`) integrado dentro de la web actual de RexiAI (`www.rexi-ai.com`), adaptado al branding actual (tema claro steel-navy `#0f3d5e`, tipografía Geist/system-ui, tokens de `src/index.css`), con tracking de Meta Pixel, captura de atribución UTM/`fbclid`, envío de leads a n8n por webhook y reserva de llamada vía Cal.com.

**Nota explícita sobre el calendario anterior:** el `BookingWidget` propio actual (`/#booking`) queda descartado y se eliminará en una tarea dedicada o se sustituirá por Cal.com (`https://cal.com/daniel-bueno-pacheco-zysyj2`). En este spec:
- En `/resultado` se incrusta Cal.com (`VITE_CALENDAR_EMBED_URL`, por defecto `https://cal.com/daniel-bueno-pacheco-zysyj2?embed=true`).
- Los CTAs principales de la landing y la sección de reserva pasan a dirigir a `/quiz` (y/o Cal.com), documentando la retirada del `BookingWidget` propio.

## Meta Pixel y atribución
- **Meta Pixel ID:** `1896251891405618` (cargado en `index.html`, con `<noscript>`).
- **Atribución persistente (`localStorage.diag_attrib`):** al aterrizar en cualquier ruta (`/`, `/quiz`, `/resultado`), guardar `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid`, `landing_url`, `query_params`.
- **Eventos del front:**
  - `PageView` en todas las páginas.
  - `InitiateCheckout` (`{ content_name: 'Diagnostico RexiAI' }`) una sola vez al responder la primera pregunta del quiz.
  - `trackCustom('VeCalendario', { content_name: 'Diagnostico RexiAI', value: costeOportunidad, currency: 'EUR' })` en `/resultado` cuando el lead encaja y se muestra el calendario.
  - NO disparar `CompleteRegistration` ni `Schedule` desde el navegador (los dispara n8n por Meta CAPI usando `fbp`, `fbc`, `fbclid`).

## Rutas
- `/quiz` → Cuestionario de diagnóstico DLP & Ciberseguridad (RexiAI).
- `/resultado` → Página de informe personalizado (lee `localStorage.diag_result`; si no existe, redirige a `/quiz`).
- `/privacy` / `/privacidad` → ya existente, enlazada desde el pie del quiz y resultado.

## Preguntas del quiz (6 preguntas rápidas, <2 minutos + formulario final con decisor)
1. **`entorno`** — *¿Qué entorno de trabajo usáis principalmente en la empresa?*
   - `Microsoft 365 (SharePoint, OneDrive, Teams, Exchange)` → score 100, flag null
   - `Google Workspace (Drive, Gmail, Docs)` → score 95, flag null
   - `Ambos (Microsoft 365 y Google Workspace)` → score 100, flag null
   - `Otro entorno / servidores propios` → **NO descarta automáticamente**: despliega un campo de texto obligatorio/opcional (*"Cuéntanos qué entorno usáis para evaluarlo"*). Si el usuario escribe un comentario no vacío, pasa a evaluación (score 65, flag `'orange'`, `disqualify: false`, guardando el comentario en `entorno_otro`). **Si elige "Otro" y lo deja vacío, queda descartado** (`score: 0, flag: 'red', disqualify: true`).
2. **`ia_confidencial`** — *¿Tus empleados usan ChatGPT u otras herramientas de IA externas donde podrían pegar contratos, datos de clientes o información confidencial?*
   - `Sí, sabemos que la usan y no tenemos controles DLP` → score 100, flag null
   - `Probablemente sí, pero no tenemos visibilidad ni bloqueo` → score 95, flag null
   - `Tenemos normas internas, pero sin bloqueo técnico` → score 80, flag null
   - `Está bloqueado técnicamente con políticas DLP activas` → score 30, flag `'orange'`
3. **`frecuencia_fuga`** — *¿Cuántos días a la semana se comparten documentos sensibles fuera de la empresa (enlaces públicos, correo externo, dispositivos personales) sin registro ni alertas?*
   - `Todos los días (5+ días/semana)` → score 100, diasSemana: 5, flag null
   - `3 a 4 días a la semana` → score 90, diasSemana: 3.5, flag null
   - `1 a 2 días a la semana` → score 75, diasSemana: 1.5, flag null
   - `Casi nunca / está todo restringido` → score 35, diasSemana: 0.5, flag `'orange'`
4. **`normativa_brechas`** — *¿Os preocupa sufrir una brecha de datos (como las que salen a diario en brechas.es / ataques continuos) o tenéis presión por normativas europeas (RGPD, NIS2, ISO 27001, clientes grandes)?*
   - `Sí, nos preocupa mucho y clientes o normativa ya nos lo exigen` → score 100, flag null
   - `Sí, nos preocupa una fuga o la salida de un empleado clave` → score 90, flag null
   - `Algo, pero aún no lo hemos priorizado` → score 65, flag null
   - `No es una prioridad ahora mismo` → score 25, flag `'orange'`
5. **`horas_manuales`** — *¿Cuántas horas a la semana dedica tu equipo (IT, administración o dirección) a revisar permisos, incidencias de acceso o controlar manualmente dónde acaban los archivos?*
   - `Más de 10 horas a la semana` → score 100, horasSemana: 12, flag null
   - `Entre 5 y 10 horas a la semana` → score 90, horasSemana: 7.5, flag null
   - `Entre 2 y 5 horas a la semana` → score 75, horasSemana: 3.5, flag null
   - `Menos de 2 horas a la semana` → score 45, horasSemana: 1, flag `'orange'`
6. **`empleados`** — *¿Cuántos empleados tiene la empresa?*
   - `Más de 150 empleados` → score 100, flag null
   - `Entre 50 y 150 empleados` → score 100, flag null
   - `Entre 20 y 50 empleados` → score 95, flag null
   - `Menos de 20 empleados` → score 0, flag `'red'`, `disqualify: true`

**Formulario final (antes de ver resultado):**
- Nombre (obligatorio)
- Empresa (opcional)
- Email corporativo (obligatorio)
- Teléfono con prefijo internacional (obligatorio si `encaja`, opcional si no encaja)
- Desplegable `rol` (*¿Quién decide si se aborda esto?*): `Yo` (100), `Yo, con socios o dirección` (95), `Otra persona aprueba el presupuesto` (80), `Lo propongo a dirección` (65).

## Scoring y cálculo en `/resultado`
- Score ponderado (0–100). Si `disqualify` → score 0. Si 2+ red flags → max 20; si 1 red flag → max 38.
- `encaja = score >= 40 && !hasDisqualifier`.
- **Métrica de impacto:** horas manuales perdidas al año (`horasSemana * 48` semanas). Como aún no se fija tarifa única de coste incidente, mostrar claramente las **horas manuales perdidas al año** (y días laborables equivalentes) + nivel de exposición DLP en categorías (`Entorno y control IA`, `Exposición y compartición`, `Cumplimiento y brechas`, `Carga manual y tamaño`).
- **Oferta en `/resultado` (rama encaja):**
  - Veredicto y lectura personalizada del caso.
  - Bloque VSL opcional (`VITE_VSL_EMBED_URL`; si vacío, se omite limpiamente sin placeholder feo).
  - Calendario embebido de Cal.com (`VITE_CALENDAR_EMBED_URL`, default `https://cal.com/daniel-bueno-pacheco-zysyj2?embed=true`) con promesa: *"Gratuita · 15–30 min · Diagnóstico DLP en 10 días (modo lectura, auditor CISSP)"*.
- **Rama no encaja:**
  - Explicación honesta (por tamaño <20 empleados o entorno sin especificar) + pasos prácticos de mejora + formulario opcional *"¿Aun así quieres que lo miremos?"* que envía a `VITE_QUIZ_NOENCAJE_WEBHOOK_URL`.

## Webhooks n8n
- `VITE_QUIZ_WEBHOOK_URL` (POST JSON al completar quiz, incluyendo respuestas, `entorno_otro`, `score`, `nivel`, `horas_anuales`, UTMs, `fbp`, `fbc`, `fbclid`, `event_source_url`, `tags`). Si está vacío, no falla ni bloquea.
- `VITE_QUIZ_NOENCAJE_WEBHOOK_URL` (POST JSON del formulario de no encaja). Si está vacío, muestra éxito igualmente.

## Retirada del BookingWidget antiguo
- Marcar/documentar y reemplazar los enlaces `#booking` de los CTAs principales hacia `/quiz`, y dejar la sección `#booking` usando el enlace a `/quiz` / Cal.com (manteniendo verdes los tests existentes o actualizándolos coherentemente según los escenarios del spec).

## Criterios de calidad
- Mantener `npm run lint`, `npm run test`, `npm run build` verdes.
- Respetar el límite de complejidad ciclomática (<= 6 por función) y módulos limpios y pequeños.
