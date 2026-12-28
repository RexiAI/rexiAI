# Spec 033 — CRM con Make/Airtable y correo de diagnóstico al visitante (RexiAI)

## Contexto y objetivo

Estamos implementando en RexiAI el backend del embudo de la lección «3. Implementación Embudo II» del curso IA Founders Accelerator. Hoy `/quiz` envía el lead a `POST /api/quiz-submit`; esa función de Vercel manda un aviso interno por Resend y, después, dispara directamente `CompleteRegistration` a Meta Conversions API. La rama `no encaja` tiene su propio endpoint para el formulario opcional de seguimiento.

El objetivo es que **Make sea el único orquestador del CRM y de las conversiones** (Airtable + Meta CAPI) para los leads del quiz de RexiAI, y que **cada visitante que completa el diagnóstico reciba por email su informe con una estética premium oscura y dorada**, inspirada en el correo de automatizado.es que se enseña en el vídeo. La entrega la hace el propio código de la web con Resend.

Decisiones ya tomadas con el usuario:

- Make recibe el lead, crea el contacto en Airtable, crea la oportunidad solo si cualifica y es quien envía los eventos a Meta. Se retira el envío directo a Meta desde Vercel para que no haya eventos duplicados.
- Resend sigue siendo el proveedor de email de la web. El plan gratuito de Resend (3.000 emails/mes y 100/día) es suficiente para este uso; Make no gestiona el correo del visitante.
- El único correo que se rediseña/añade es **el de diagnóstico al visitante**. El aviso interno de operador que ya existe se mantiene como está; no se añaden correos de reunión agendada ni de otro tipo.
- El correo se envía siempre que un visitante completa el quiz, encaje o no encaje. El formulario opcional de la rama `no encaja` no envía ese correo.
- La configuración real de Airtable, Make, Cal.com, Meta y Vercel es operativa y la hace el asistente en esas cuentas; los secretos nunca se guardan en el repositorio. Este documento describe lo que el código de RexiAI debe hacer para que esa configuración funcione.

## 1. Integración saliente con Make

- El endpoint `POST /api/quiz-submit` debe reenviar cada lead válido a un webhook de Make, de servidor a servidor. La URL se configura en una variable de entorno **de servidor** nueva, por ejemplo `MAKE_QUIZ_WEBHOOK_URL` (nunca prefijada con `VITE_`, nunca hardcodeada y nunca registrada en logs). En `.env.example` aparece vacía y en la documentación se explica para qué sirve.
- Para cada petición válida se hace **una sola** llamada `POST` a esa URL con `Content-Type: application/json`. La respuesta de Make es rápida; la llamada debe tener un timeout acotado (el mismo orden que los webhooks existentes de la casa, 4–8 s) y no debe reintentar automáticamente para no duplicar contactos.
- Se reenvían tanto los leads que encajan como los que no encajan (Make decide qué hacer con cada uno). Una petición inválida (400) o con método incorrecto (405) no llama a Make. La rama `no encaja` (`/api/quiz-noencaja`) no se reenvía a Make en esta spec.
- El cuerpo enviado a Make es el payload del quiz ya validado, con los campos que Make necesita para crear el contacto y calcular la oportunidad: nombre, empresa, email, teléfono, rol, respuestas, score, nivel, encaja, horas anuales, días laborables anuales, coste de oportunidad, motivo de descarte, `entorno_otro`, etiquetas, atribución (UTM, `fbclid`, `fbp`, `fbc`, URL de origen) y el idioma del diagnóstico. Los campos que falten en un lead concreto se envían vacíos o con el valor por defecto que ya use el parser, nunca `undefined` sin serializar. Se admiten campos extra que el frontend ya manda hoy.
- El payload debe bastar para que el escenario «QUIZ AUTOMATION» de Make, configurado por el asistente, rellene Airtable y mande a Meta los datos del lead. En particular, como Meta exige datos personales normalizados y hasheados, el contrato con Make debe incluir el email y el teléfono tal como los envía hoy el quiz (Make se encarga del hash y del envío); no se manda ningún token de Meta desde la web.
- Si `MAKE_QUIZ_WEBHOOK_URL` no está configurada, el comportamiento debe ser explícito y comprobable: el lead no se pierde silenciosamente y el endpoint responde error de configuración (503) o, como mínimo, un fallo de entrega controlado; el correo interno y el correo al visitante se intentan igualmente si sus credenciales están. No debe romperse la respuesta al frontend de forma que impida ver el resultado del quiz.
- Las entregas son independientes: el fallo del correo al visitante no debe impedir el aviso interno ni el envío a Make; el fallo de Make no debe impedir los correos. El endpoint debe intentar todos los canales antes de responder e informar del resultado de cada uno de forma acotada y sin datos personales ni secretos (por ejemplo flags booleanos `crmSent`, `visitorEmailSent`, `operatorEmailSent`). El estado HTTP y el cuerpo de error deben ser coherentes con los tests existentes o actualizarse junto con ellos.

## 2. Retirada del envío directo a Meta desde Vercel

- `api/quiz-submit.ts` deja de invocar la función que manda `CompleteRegistration` a `graph.facebook.com`. Se elimina el módulo de CAPI directo si ya no lo usa nadie y se actualizan tests, `.env.example`, README y textos de la app que dijeran que Vercel envía los eventos a Meta.
- `META_CAPI_TOKEN` deja de ser una variable necesaria en el runtime de Vercel; el token se usará solo en la configuración de Make. El píxel del navegador y sus eventos de front (PageView, InitiateCheckout, VeCalendario…) no se tocan.
- No debe quedar ninguna llamada de red a `graph.facebook.com` desde las funciones de Vercel. Las pruebas deben comprobar que una petición válida a `/api/quiz-submit` no hace ninguna llamada a Meta.

## 3. Correo de diagnóstico al visitante

### Comportamiento

- Al completar el quiz con éxito se renderiza un **informe de diagnóstico para el lead** y se envía con Resend a `lead.email` (el visitante), no al buzón del operador. El aviso interno actual al operador (destino `OPERATOR_EMAIL`/`EMAIL_TO`) se sigue enviando igual que antes, con su asunto y formato actuales.
- El remitente del correo al visitante es el remitente verificado de RexiAI que ya usa la app (`RESEND_FROM` o `EMAIL_FROM`; el valor de producción es `RexiAI <info@rexi-ai.com>`). El `reply_to` del correo al visitante es el buzón real de la empresa (`info@rexi-ai.com`, configurable con la variable de entorno existente que corresponda), nunca el email del propio visitante.
- Se envía para `encaja: true` y para `encaja: false`. El contenido debe ser el diagnóstico real del visitante usando los datos ya calculados en el servidor (no una plantilla genérica): como mínimo nombre de pila, score, nivel, coste de oportunidad anual formateado en euros, horas anuales y días laborables anuales. En la rama que no encaja el tono es honesto y no comercial; no se inventa una oportunidad ni se promete nada.
- El idioma del correo sigue al idioma en que el visitante hizo el quiz (español por defecto; inglés si lo hizo en inglés). Hoy el payload del quiz no lleva el idioma: si hace falta, se añade `locale` al payload generado por el frontend y al tipo del servidor, manteniendo compatibilidad con payloads antiguos sin ese campo.
- Todos los datos introducidos por el usuario que se interpolen en HTML o texto se escapan correctamente. Los valores ausentes tienen un fallback razonable. El asunto no permite inyección de cabeceras. No se incluyen etiquetas internas, motivos de descarte crudos, tokens, UTMs ni datos de tracking del operador en el correo al visitante.

### Diseño del correo (superficie visual a rediseñar)

Referencia: el correo de automatizado.es que el ponente abre en Gmail en el minuto ~05:35 del vídeo de la lección. Es un informe con formato editorial, muy distinto de las líneas `<p>` del aviso interno actual.

- **Estética general:** fondo exterior casi negro; tarjeta central oscura (tonos negro/azulado muy profundo, no blanco) de unos 600–640 px de ancho máximo, centrada, con mucho aire y bordes redondeados en los bloques; acentos en dorado cálido (#C8A96A o similar) para antetítulos, etiquetas y filetes; texto principal en blanco roto y secundario en gris azulado/lila claro. Se recrea el lenguaje visual de la referencia adaptado a RexiAI: logo y nombre RexiAI, no se copia la marca AUTOMATIZADO ni sus textos.
- **Cabecera:** icono/logo de RexiAI (el logo público de la web) y nombre de marca con espaciado amplio. Si las imágenes no cargan, el nombre textual debe seguir siendo legible.
- **Bloque de apertura:** antetítulo en versalitas doradas «TU DIAGNÓSTICO»; titular en tipografía serif elegante con el nombre del visitante, del estilo «Daniel, aquí tienes tu informe»; párrafo breve que explique que es una estimación con sus propias respuestas y no una auditoría.
- **Caja destacada:** recuadro ligeramente más claro que la tarjeta, con etiqueta dorada en mayúsculas espaciadas («COSTE DE OPORTUNIDAD ANUAL»), la cifra grande en euros con formato español y una frase de apoyo que destaque en negrita las horas al año que representan.
- **Resumen del diagnóstico:** filas etiqueta/valor con separación clara para el nivel de trabajo evitable y la puntuación; incluir los indicadores anteriores con la nomenclatura y los textos localizados que ya usa la página de resultado de RexiAI. Se puede incluir una lectura breve del resultado adecuada a cada rama, sin inventar cifras.
- **Cierre:** pie discreto con una frase de por qué recibe el correo y enlace a rexi-ai.com (y aviso legal/enlace a la política de privacidad si encaja con el estilo). Nada de pies de “email de sistema” genéricos ni texto interno.
- **Compatibilidad:** HTML de email autocontenido, con estilos inline y/o `<style>` progresivo, maquetación basada en tablas, ancho fluido para móvil, sin JavaScript, sin fuentes externas obligatorias (usar pilas serif y sans del sistema con fallback), imágenes con `alt` y texto alternativo. Debe verse bien con imágenes bloqueadas y en modo oscuro de Gmail. Incluir versión `text` completa y coherente, `subject` específico del diagnóstico (con el nombre o la marca) y un preheader útil. No incrustar recursos locales ni rutas relativas: el logo debe usar una URL pública absoluta de RexiAI.
- **Tamaño y limpieza:** el HTML resultante debe ser determinista y manejable (sin frameworks de email nuevos si no son imprescindibles). Se valoran helpers puros y testeables por secciones.

## 4. Resultado esperado del embudo (contexto operativo)

Con la configuración externa que hará el asistente: el visitante completa el quiz → Vercel valida → envía el correo de diagnóstico al visitante y el aviso interno → Make recibe el lead y crea el contacto en Airtable → Meta recibe los eventos desde Make → si cualifica se crea la oportunidad y se dispara la siguiente fase del escenario → cuando agenda en Cal.com, su webhook actualiza el contacto en Airtable a «Agendado». El código de esta spec es responsable de la primera parte (captura, correos y reenvío fiable a Make); la configuración de escenarios, base, calendario y variables de entorno de producción se verifica aparte.

## 5. Fuera de alcance

- No se cambian preguntas, scoring, diseño de la web, rutas ni la página de resultado.
- No se rediseña el aviso interno actual, ni se añaden correos de reunión agendada, ni se tocan los correos de facturación/booking existentes.
- No se versiona ninguna credencial real ni se crean/rotan tokens desde el código.
- No se hace merge ni push a `main`; el SDLC termina en PR en borrador para revisión humana.

## Criterios de calidad

- Todo el código nuevo queda cubierto por tests unitarios y de integración en el framework existente (Vitest), con los IDs de aceptación que genere la fase de spec.
- `npm run lint`, `npm run test` y `npm run build` en verde; complejidad ciclomática ≤6 y sin secretos hardcodeados.
- La documentación de variables de entorno refleja el nuevo flujo (Make sí, CAPI directo no; Resend para los dos correos).
