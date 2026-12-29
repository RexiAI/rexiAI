# AC-035: Inventario del embudo actual y copia en `anteriores/`

## AC-035-01 — El inventario lista el contrato vigente del embudo
Given la rama base con el embudo React actual
When se lee `docs/migracion-quiz/01-inventario-actual.md`
Then aparecen las cinco preguntas (`entorno`, `ia_confidencial`, `normativa_brechas`, `horas_manuales`, `empleados`) y el paso `rol` con sus opciones y pesos
And aparece que `empleados = menos_20` descalifica y que el corte de encaje es 40
And aparecen los campos del formulario y que el teléfono solo es obligatorio cuando el resultado encaja
And aparece el píxel `997407506556234` con los eventos `PageView`, `InitiateCheckout` y `VeCalendario` y la clave de consentimiento `rexi_cookie_consent`
And aparecen las URLs `/api/quiz-submit` y `/api/quiz-noencaja`, la cabecera `Idempotency-Key` y la lista completa de campos de ambos payloads
And aparecen el enlace de Cal.com con sus parámetros de precarga y las claves `diag_result` y `diag_attrib`
And cada afirmación lleva una referencia `ruta:línea` que existe en la rama base

## AC-035-02 — La copia de las páginas actuales vive en `anteriores/` y no se publica
Given la carpeta `anteriores/` creada
When se compara cada archivo con su original en `src/`
Then el contenido es idéntico byte a byte para las páginas, componentes, dominio e i18n enumerados en Task 1
And `.vercelignore` en la raíz incluye `anteriores/`

## AC-035-03 — Nada importa la copia y no llega al bundle
Given `anteriores/` en el árbol de trabajo
When se buscan importaciones desde `src/`, `api/`, los HTML y `vite.config.ts`
Then ninguna ruta apunta a `anteriores/`
And `dist/` no contiene ningún archivo que provenga de `anteriores/` tras `npm run build`
