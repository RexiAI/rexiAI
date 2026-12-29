# AC-036-01 — Núcleo del quiz de ciberseguridad

## AC-036-01

Given el funnel estático de RexiAI
When se cargan las preguntas activas
Then hay exactamente cinco, en orden `entorno`, `ia_confidencial`, `normativa_brechas`, `empleados`, `urgencia`, con los pesos 20/30/20/20/10 y las opciones de la tabla de `10-tasks.md`;
And `entorno` ofrece Microsoft 365, mixto, Google Workspace y otro;
And `otro` tiene `salida: true`, `google` es naranja y no rojo, y `menos_20` es rojo;
And ya no existen las preguntas de `sector`, `volumen`, `tiempo`, `equipo` ni campos de minutos/semana en el funnel activo.
