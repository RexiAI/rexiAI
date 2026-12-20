# AC-025: Hero and Services copy without fixed 10-day delivery promises

## AC-025-01 — ES hero subtext and first capability deliverable omit 10-day timeline and use closed-scope copy
Given the Spanish locale dictionary `es`
When reading `es.hero.subtext` and `es.services.capabilities[0].deliverable`
Then `es.hero.subtext` equals `"Especialistas en Microsoft 365 y Purview; también auditamos Google Workspace, entornos híbridos y ERP. Diagnosticamos brechas DLP, implantamos controles reales y automatizamos tus procesos críticos con alcance, precio y calendario cerrados antes de empezar."`
And `es.services.capabilities[0].deliverable` equals `"Diagnóstico priorizado en modo lectura y hoja de ruta ejecutable con calendario cerrado, con implantación opcional en Microsoft Purview y controles anti-exfiltración en producción."`
And neither string contains `"10 días laborables"`

## AC-025-02 — EN hero subtext and first capability deliverable omit 10-day timeline and use closed-scope copy
Given the English locale dictionary `en`
When reading `en.hero.subtext` and `en.services.capabilities[0].deliverable`
Then `en.hero.subtext` equals `"Specialists in Microsoft 365 and Purview; we also audit Google Workspace, hybrid environments, and ERPs. We diagnose DLP gaps, deploy real controls, and securely automate your critical processes with fixed scope, price, and schedule agreed before work starts."`
And `en.services.capabilities[0].deliverable` equals `"Read-only prioritized diagnostic and executable remediation roadmap on a fixed schedule, with optional production implementation in Microsoft Purview and anti-exfiltration controls."`
And neither string contains `"10 business days"`
