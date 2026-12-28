# SPEC 034 — Entrega fiable del diagnóstico (propuesta)

- **Estado:** alcance aprobado por el usuario el 28/12/2026 a las 17:37; se implementa en las PRs existentes.
- **Ámbito:** API de quiz de rexiaAI y cuadra-web, correo Resend, CRM Airtable, Meta CAPI y sincronización Cal.com.
- **Fecha:** 28/12/2026.
- **Objetivo:** eliminar los estados parciales entre canales y converger siempre al mismo resultado sin duplicar efectos.

## 1. Problema observable

En la v2 cada petición del quiz hace tres cosas independientes: Resend al visitante, Resend al operador y POST a Make. Make, a su vez, encadena Airtable y Meta por HTTP. No existe una transacción que abarque esos sistemas.

Consecuencias actuales:

- `crmSent=true` solo significa que el webhook de Make aceptó la petición, no que terminaran sus nodos.
- Si Resend falla y Make funciona, el CRM ya cambió y el reintento del navegador puede duplicar correos o efectos.
- Si Make falla después de crear el contacto, el reintento puede duplicar el contacto antes de completar la oportunidad.
- Si Meta falla a mitad, los event_id deterministas ya evitan conversiones duplicadas, pero no recuperan automáticamente el evento perdido.
- Airtable y Resend no ofrecen una transacción distribuida entre sí. Por tanto **no se puede prometer exactly-once extremo a extremo**; lo correcto es at-least-once con efectos idempotentes y reconciliación.

## 2. Decisión propuesta: inbox + outbox transaccional

Introducir un almacén transaccional pequeño (PostgreSQL gestionado, por ejemplo Neon o Supabase en su tier gratuito) como **libro de hechos y cola durable**. Las APIs de Vercel y un worker dejan de intentar hacer todo dentro de la petición HTTP.

```text
Navegador
  │ POST /api/quiz-submit  (Idempotency-Key = UUID del intento)
  ▼
Vercel API ── BEGIN
                INSERT inbox(event_id UNIQUE, payload, estado=recibido)
                INSERT outbox(event_id, topic, payload) × N
              COMMIT
  └─► 202 Accepted {event_id}    (sin correo ni Airtable en línea)

Vercel Cron / Worker cada minuto
  └─► claim lote con SELECT … FOR UPDATE SKIP LOCKED
        ├─ outbox.email.visitor   → Resend Idempotency-Key = event_id:visitor
        ├─ outbox.email.operator  → Resend Idempotency-Key = event_id:operator
        ├─ outbox.crm.contact     → Airtable upsert por Quiz Event ID
        ├─ outbox.crm.opportunity → Airtable upsert por Source Event ID
        ├─ outbox.meta.complete   → CAPI event_id determinista
        ├─ outbox.meta.lead       → CAPI event_id determinista
        └─ outbox.meta.schedule   → CAPI event_id determinista
              éxito → estado=sent, sent_at
              error transitorio → attempts++, available_at=backoff, last_error
              > N intentos → dead_letter + alerta operador
```

### 2.1 Ingesta idempotente

- El frontend genera un UUID por intento de envío y lo reutiliza en los reintentos; viaja como `Idempotency-Key`.
- La API calcula un `event_id` canónico (`brand:quiz:<uuid>`), válido para cualquier payload.
- `INSERT … ON CONFLICT (event_id) DO NOTHING`: un reintento devuelve el mismo estado, no crea nuevos trabajos.
- El commit del inbox y de todos los trabajos del outbox es atómico: o consta el hecho con todo lo que hay que derivar, o no consta nada.
- La petición al usuario puede recibir 202 con el identificador para consultar `/api/submissions/:id` (estado por canal). El visitante recibe el diagnóstico cuando el trabajo `email.visitor` termina, no antes de que el hecho esté persistido.

### 2.2 Worker y semántica de fallos

- Reclamar lotes con `FOR UPDATE SKIP LOCKED` permite varios workers sin entregar dos veces el mismo trabajo.
- Un lease con vencimiento permite recuperar trabajos de un worker caído.
- Reintentos con backoff exponencial y jitter; límite de intentos y dead-letter con alerta. Errores permanentes (payload inválido, dominio rechazado) no se reintentan indefinidamente.
- Como mínimo una entrega: un worker puede caer después de que el proveedor acepte y antes de marcar `sent`; por eso cada efecto debe ser idempotente también en el proveedor.
- Responsabilidad de idempotencia por consumidor:
  - **Resend:** cabecera `Idempotency-Key` estable por mensaje (`<event_id>:visitor`, `<event_id>:operator`). Evita dos correos si se repite el envío.
  - **Airtable:** `Quiz Event ID` en Contact y `Source Event ID` en Opportunity como claves de negocio. El worker busca por clave y crea una sola vez; idealmente el esquema se gestiona con un campo único o se sustituye por una tabla propia con restricción UNIQUE.
  - **Meta:** mismo `event_name` + `event_id` determinista. Es la deduplicación nativa de CAPI.
- El estado de cada canal es un hecho independiente: un fallo de correo no deja el CRM a medias y un reintento de correo no repite la oportunidad.

### 2.3 Calendario: eventos ordenados y convergencia

- Cal.com también entra en el inbox; su webhook responde 2xx solo tras persistir el hecho.
- Cada evento se guarda con `triggerEvent`, `uid`, `startTime`, `createdAt` y una clave de idempotencia estable. Si el proveedor permite configurar secreto de firma, se valida HMAC antes de insertar.
- El estado de una reserva es una máquina de estados por `Booking UID`: `scheduled → rescheduled* → cancelled`. Una reprogramación conserva el historial de tiempos.
- Si los eventos llegan desordenados, se resuelve por versión/`createdAt`: una cancelación confirmada no puede quedar resucitada por una entrega antigua de creación. Los conflictos quedan registrados.
- `Schedule` es un efecto del hecho `scheduled/rescheduled`, no del calendario del worker. Un reschedule emite otro Schedule con event_id de la nueva versión. La cancelación no emite un Schedule negativo: actualiza CRM y, si negocio lo necesita, emite una audiencia personalizada de exclusión.
- Un barrido de reconciliación consulta las reservas recientes en Cal.com y compara con el estado local; también reprocesa outbox atascado.

## 3. Alternativa sin introducir base de datos nueva

Mantener Make y añadir reconciliación en Vercel es más barato al principio, pero no cumple el objetivo de atomicidad: Airtable no ofrece transacciones multi-tabla y Make noexpone una transacción con el proveedor. Se podría aproximar con un campo `Delivery Status` y pasos idempotentes en Make, pero una caída entre el envío al proveedor y la escritura del estado seguiría siendo ambigua. Útil como transición; no recomendada como solución definitiva.

## 4. Plan de migración por fases

1. **Fase 0 (ya hecha en v2):** claves deterministas, campos dedicados, CAPI event_ids y deduplicación de envíos ya procesados. Evidencia: repeticiones del mismo quiz no crean nuevo contacto/oportunidad.
2. **Fase 1:** crear outbox y worker; mantener Make en modo sombra comparando resultados, sin ser fuente de verdad.
3. **Fase 2:** pasar Resend, Airtable y CAPI al worker; conservar el webhook de Make solo como compatibilidad temporal. Debido al límite de dos escenarios activos, no añadir un tercer escenario: el worker sustituye la orquestación, no se suma a ella.
4. **Fase 3:** activar reconciliación Cal.com y retirar `crmSent` binario; exponer estados `accepted` / `email_delivered` / `crm_synced` / `meta_sent`.

## 5. Criterios de aceptación de la futura implementación

- [ ] Matar el proceso de API antes del commit no deja correos, contactos ni eventos; después del commit la petición se puede reintentar y el sistema converge.
- [ ] 100 reintentos concurrentes con la misma Idempotency-Key generan exactamente un contacto, una oportunidad y un correo por destinatario.
- [ ] Un 500 transitorio de Meta se reintenta con backoff y no repite ni el correo ni el CRM.
- [ ] Un fallo permanente queda en dead-letter con alerta y estado consultable, sin bucles infinitos.
- [ ] Un `BOOKING_CANCELLED` seguido de una entrega antigua de `BOOKING_CREATED` no deja la reserva como programada.
- [ ] Reprogramación actualiza fecha/estado y emite exactamente un Schedule nuevo deduplicable.
- [ ] Dashboard/API muestra estado independiente por canal y trazabilidad por event_id, sin exponer tokens ni datos personales innecesarios.

## 6. Alcance de esta iteración y exclusiones

Decisión del usuario: **implementar el plan completo de §2–§5 ahora**, en las ramas y PRs existentes. La frase de «fuera de alcance» de la propuesta inicial queda sustituida por esta decisión.

- Se crea el libro de hechos y la cola outbox sobre PostgreSQL estándar (compatible con un proveedor gestionado del tier gratuito, por ejemplo Neon o Supabase) con una abstracción de persistencia que permita tests deterministas sin credenciales externas.
- Se implementa el worker/cron, estados por canal, reintentos con backoff, leasing, dead-letter y reconciliación Cal.com, y se integran en las APIs de quiz y en la recepción de eventos de Cal.com.
- Se sustituye la orquestación de Make por el worker para los efectos cubiertos (correo, CRM, Meta). Make no se actualiza ni se añade un tercer escenario activo.
- No se cambia el proveedor de correo (Resend), no se migra el resto del dominio a Postgres, no se cambia el plan de Make, no se publican credenciales y no se fusiona ninguna PR a `main`.
- La provisión real de infraestructura externa nueva se controla por variables de entorno. Si el entorno no facilita credenciales, la implementación debe quedar completa y probada con adaptadores locales/dobles, documentando exactamente la configuración que falta; no debe bloquearse por ello ni fingir una verificación externa.
