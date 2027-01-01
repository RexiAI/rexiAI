# 038 — Ajustes previos a anuncios en rexi-ai.com

Ajustes previos a anuncios en rexi-ai.com (sin tocar el flujo de eventos VeAgenda/VeCalendario):

1. En la sección `#booking` de la home (es/en), eliminar la referencia obsoleta a "calcular tus horas manuales perdidas al año" y alinear el texto con el diagnóstico real de exposición de datos / DLP en `/quiz`.
2. En `src/funnel/resultadoCopy.ts` añadir la foto real de Daniel Bueno en `PERSONA.foto` (y renderizarla en `resultadoPageView.ts` si existe, con fallback a iniciales). El archivo de imagen está adjunto en `specs/038-pre-ads-booking-resultado-polish/daniel-bueno.png` y debe instalarse en `public/daniel-bueno.png` (referenciado como `/daniel-bueno.png` en `PERSONA.foto`).
3. En la pantalla cualificada de `/resultado`, mostrar 2-3 puntos concretos de diagnóstico derivados de las respuestas del usuario (entorno, control IA/enlaces, motivo/urgencia) antes del embed de Cal.com para cumplir la promesa de "tu informe".
