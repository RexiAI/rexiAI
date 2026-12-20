# AC-025: Pricing copy without fixed week durations and with unified 48h proposal turnaround

## AC-025-03 — ES pricing intro unifies proposal turnaround to 48 h and removes 24 h
Given the Spanish locale dictionary `es`
When reading `es.pricing.intro`
Then `es.pricing.intro` equals `"Trabajamos con pymes de 25 a 250 empleados. Especialistas en Microsoft 365 y Purview, con alcance a medida para Google Workspace, entornos híbridos y ERP. Entregamos presupuesto y calendario cerrados en 48 h tras la sesión técnica de 30 minutos."`
And `es.pricing.intro` contains `"48 h"`
And `es.pricing.intro` does not match `/\b24\s*h\b/i`

## AC-025-04 — EN pricing intro unifies proposal turnaround to 48 hours and removes 24 hours
Given the English locale dictionary `en`
When reading `en.pricing.intro`
Then `en.pricing.intro` equals `"We work with B2B SMEs of 25 to 250 employees. Specialists in Microsoft 365 and Purview, with tailored scope for Google Workspace, hybrid environments, and ERPs. Closed-scope proposal and schedule within 48 hours of the 30-minute technical session."`
And `en.pricing.intro` contains `"48 hours"`
And `en.pricing.intro` does not match `/\b24\s*hours\b/i`

## AC-025-05 — ES diagnostic and implementation cards use closed-scope operating mode copy with no fixed week durations
Given the Spanish locale dictionary `es`
When reading `es.pricing.diagnostic` and `es.pricing.implementation`
Then `es.pricing.diagnostic.tag` equals `"Formato 01 · Diagnóstico"`
And `es.pricing.diagnostic.figure` equals `"Solo lectura · Alcance cerrado"`
And `es.pricing.diagnostic.note` equals `"Auditoría sin cambios en producción sobre correo, nube, permisos externos e IA generativa, con informe ejecutivo y hoja de ruta priorizada. Especialidad nativa en Microsoft 365 / Purview; alcance y calendario cerrados por escrito tras la llamada para Google Workspace y entornos híbridos."`
And `es.pricing.implementation.tag` equals `"Formato 02 · Ejecución"`
And `es.pricing.implementation.figure` equals `"En producción · Alcance cerrado"`
And `es.pricing.implementation.note` equals `"Despliegue nativo en Microsoft Purview / M365 o arquitectura adaptada a tu stack corporativo, automatización segura de flujos internos sin datos expuestos, documentación técnica y traspaso al equipo IT. Precio y calendario cerrados antes de iniciar."`
And none of those fields contain `"2 semanas"` or `"4-6 semanas"`

## AC-025-06 — EN diagnostic and implementation cards use closed-scope operating mode copy with no fixed week durations
Given the English locale dictionary `en`
When reading `en.pricing.diagnostic` and `en.pricing.implementation`
Then `en.pricing.diagnostic.tag` equals `"Format 01 · Diagnostic"`
And `en.pricing.diagnostic.figure` equals `"Read-only · Closed scope"`
And `en.pricing.diagnostic.note` equals `"Zero-change audit across email, cloud storage, external permissions, and generative AI, delivering an executive report and prioritized roadmap. Native specialty in Microsoft 365 / Purview; scope and schedule locked in writing after the call for Google Workspace and hybrid environments."`
And `en.pricing.implementation.tag` equals `"Format 02 · Execution"`
And `en.pricing.implementation.figure` equals `"Production deployment · Closed scope"`
And `en.pricing.implementation.note` equals `"Native deployment in Microsoft Purview / M365 or architecture tailored to your corporate stack, secure internal workflow automation without exposed data, technical documentation, and IT handover. Fixed price and schedule agreed before kickoff."`
And none of those fields contain `"2 weeks"` or `"4-6 weeks"`
