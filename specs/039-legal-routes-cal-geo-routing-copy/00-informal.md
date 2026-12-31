# 039 — Legal Routes 404 Fix, Cal.com Geo-Routing & Copy Localization

Fix P0 — Rutas legales 404: Hacer que /privacy, /legal y /aviso-legal (o redirect 301 /aviso-legal → /legal) devuelvan HTTP 200 en producción (revisar ~/projects/rexiAI/vercel.json y el build de páginas legales).
• Geo-routing de Cal.com por país:
    • En ~/projects/rexiAI/api/config.ts, devolver country leyendo req.headers['x-vercel-ip-country'] (fallback 'ES').
    • Añadir selector/confirmación de país en el formulario de contacto del quiz (preseleccionado por country / prefijo telefónico) para no fallar con VPNs.
    • En ~/projects/rexiAI/src/funnel/config.ts, resolver la URL de Cal.com dinámicamente a partir de un mapa configurable por país servido desde /api/config (ej. `CALENDAR_URLS_BY_COUNTRY` como JSON `{ "ES": "https://...", "MX": "https://...", "US": "https://..." }` + fallback `CALENDAR_URL_DEFAULT` / `CALENDAR_EMBED_URL`), sin hardcodear países ni URLs en código ni en build-time.
    • Confirmar que el evento de cualquier socio dispara a ~/projects/rexiAI/api/cal-webhook.ts (vía Cal.com Team o múltiples secretos configurables, ej. `CAL_WEBHOOK_SECRET` + `CAL_WEBHOOK_SECRETS`) para no perder tracking CAPI.
• Localización y limpieza de copy:
    • Si country es MX o US, quitar "en España" del hero y eliminar referencias exclusivas a ENS/NIS2 en las opciones del quiz.
    • En #booking de la home, eliminar el copy viejo de "horas manuales perdidas al año" y dejar un único CTA hacia /quiz (quitar el doble botón que parte la atribución).
• E2E requerido: verificar HTTP 200 en /privacy, /legal, /aviso-legal; simular country=ES y country=MX/US comprobando que el iframe/enlace de Cal.com y el copy del hero cambian correctamente.
