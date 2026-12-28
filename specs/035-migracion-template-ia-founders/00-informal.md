# Migración del embudo de quiz a la nueva plantilla de IA Founders Accelerator

Quiero pasar mi embudo de quiz a la versión nueva de la plantilla de IA Founders Accelerator:
https://github.com/quico637/quiz-diagnostico-template

Primero:
1. Lee mis archivos actuales enteros y dime qué preguntas, campos del formulario, eventos del píxel, webhooks y calendario tengo.
2. Descarga la plantilla nueva en una carpeta temporal y lee su README.md, quiz.html, resultado.html, gracias.html, eventos-por-pantalla.md y la carpeta ejemplo-clinicas-estetica/.
3. Guarda una copia de mis páginas actuales en una carpeta "anteriores/", fuera de lo que se publica (añádela a .vercelignore).

Después monta la versión nueva con lo mío:
- Título que empieza por «Descubre».
- Quiz de 5 preguntas de mi nicho: qué tipo de empresa es, cuántas veces a la semana, cuánto tiempo cada vez, cuánta gente trabaja y para cuándo lo quieren. Reutiliza mis textos donde encajen y enséñame las 5 antes de seguir.
- Filtro B2B: la última respuesta de la pregunta 1 es para quien me llega por error [QUIÉN, p. ej. pacientes que buscan un tratamiento]. Ve la pantalla de salida: ni formulario ni envío al webhook.
- Formulario de una pantalla: nombre, email y WhatsApp obligatorios, y empresa opcional.
- Al enviar, los 4,5 segundos de «Preparando tu informe» antes de la agenda.
- /resultado: solo la agenda, con mi evento de Cal.com [ENLACE] y mi foto [ARCHIVO, o vacío].
- /gracias: página nueva que solo pide contestar a mi WhatsApp. Sin vídeo.

No puede cambiar:
- La URL de mis webhooks ni los nombres de los campos que ya envío. Los de las preguntas que quites se siguen enviando vacíos ('').
- El corte de 40 que usa mi escenario de Make.
- Mi píxel, la captura de UTM, fbp, fbc y fbclid, ni mi dominio.
- CompleteRegistration, Lead y Schedule los manda Make. Si alguna página los dispara, quítalos.

Pruébalo en local antes de publicar, con el webhook simulado, a 375×548 y a 1280 px. Recorre las cuatro ramas: encaja, encaja sin fecha, no encaja y sale por el filtro B2B. Enséñame los eventos de cada una y el JSON que iría al webhook, comparado con el de mi versión anterior. No publiques nada hasta que te lo diga.

Al final, dame la lista de lo que tengo que tocar yo en Cal.com y en Make.
