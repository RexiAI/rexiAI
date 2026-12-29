# AC-035: Runtime compartido del embudo

## AC-035-04 — Las URLs y constantes salen de la configuración del repo
Given `src/funnel/config.ts` importado en un test
When no hay variables `VITE_*` definidas
Then `WEBHOOK_URL` es `/api/quiz-submit` y `WEBHOOK_URL_NOENCAJA` es `/api/quiz-noencaja`
And `CALENDAR_EMBED_URL` es `https://cal.com/daniel-bueno-pacheco/30min`
And las constantes son `CORTE_ENCAJA = 40`, `TARIFA_HORA = 50`, `SEMANAS_ANIO = 48`, `HORAS_JORNADA = 8`, `COSTE_MINIMO = 5000`, `SINGLE_RED_FLAG_CAP = 38`, `MULTI_RED_FLAG_CAP = 20`, `ESPERA_INFORME_MS = 4500`, `ESPERA_CALENDARIO_MS = 12000`
And con `VITE_QUIZ_WEBHOOK_URL`, `VITE_QUIZ_NOENCAJA_WEBHOOK_URL` y `VITE_CALENDAR_EMBED_URL` definidas se usan esos valores
And `isLocalHost` es verdadero para `localhost` y `127.0.0.1` y falso para el resto

## AC-035-05 — La atribución conserva la forma actual de `diag_attrib`
Given una visita a `/quiz?utm_source=meta&utm_campaign=enero&fbclid=abc`
When se captura la atribución
Then `localStorage.diag_attrib` contiene `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid`, `landing_url` y `query_params`
And `query_params` es la cadena cruda de la query
And una segunda visita sin parámetros conserva `landing_url` y `query_params` anteriores

## AC-035-06 — Los identificadores de Meta se resuelven como hoy
Given un cookie `_fbp=fb.1.999.123` y un `fbclid` en la URL
When se leen los identificadores de Meta
Then `fbp` es `fb.1.999.123`
And `fbc` es el cookie `_fbc` si existe o `fb.1.<timestamp>.<fbclid>` si no
And sin `fbclid` en la URL, `fbclid` se deriva de `_fbc` cuando éste existe y queda vacío si no

## AC-035-07 — Sin consentimiento no se carga el píxel
Given una visita sin `rexi_cookie_consent`
When la página llama a `bootPixel()`
Then no se añade ningún script de `connect.facebook.net` y no se llama a `fbq`
And ningún evento se registra
And tras aceptar el aviso se guarda `rexi_cookie_consent = accepted`, se inicializa el píxel `997407506556234` y se dispara `PageView` una vez

## AC-035-08 — En localhost el píxel es simulado
Given `location.hostname === 'localhost'`
When la página llama a `bootPixel()`
Then se instala un `fbq` que apunta las llamadas en `window.__eventos` y nunca se inyecta el script de red
And `evento('QuizPregunta1', {pregunta: 'sector', numero: 1})` deja una entrada en `window.__eventos`

## AC-035-09 — Cada evento cuenta una vez y nada de terceros
Given dos llamadas a `evento('VeAgenda')` en la misma página
When se registra el píxel
Then solo hay una llamada a `fbq` para ese evento
And `src/funnel/**`, `quiz.html`, `resultado.html` y `gracias.html` no contienen `CompleteRegistration`, `Lead` ni `Schedule` como eventos de píxel
And ninguno de los tres HTML carga Google Fonts ni `intl-tel-input`
And la lógica de atribución, píxel y consentimiento solo existe en `src/funnel/*` y `src/domain/*`, sin copias en línea en los HTML

## AC-035-10 — El aviso de consentimiento usa la clave actual
Given una visita sin decisión guardada
When la página monta el aviso
Then se ve un diálogo con acciones de aceptar y rechazar, accesibles por teclado
And rechazar guarda `rexi_cookie_consent = rejected` y no carga el píxel
And con una decisión previa el aviso no se muestra
