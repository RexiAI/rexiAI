const ENV_SUMMARIES: Record<string, string> = {
  m365: 'Visibilidad y controles sobre Microsoft 365 (SharePoint, OneDrive, Teams, Purview) y uso de IA pública.',
  google:
    'Controles sobre Google Workspace (Drive, Gmail, Docs) y salida de información hacia IA pública.',
  mixto:
    'Gobierno unificado entre Microsoft 365 y Google Workspace frente al pegado en IA pública.',
}

const COMPLIANCE_SUMMARIES: Record<string, string> = {
  exigencia_normativa:
    'Presión directa por auditorías, clientes o normativas (ISO 27001, NIS2, ENS, RGPD).',
  contratos_sensibles:
    'Protección de contratos, nóminas y datos críticos ante fugas o salida de empleados clave.',
}

export function envSummary(entorno: string, entornoOtro: string): string {
  if (ENV_SUMMARIES[entorno]) return ENV_SUMMARIES[entorno]
  const label = entornoOtro ? `tu entorno (${entornoOtro})` : 'tu entorno corporativo'
  return `Evaluación de controles técnicos en ${label} y restricción de IA pública.`
}

export function complianceSummary(normativa: string): string {
  return (
    COMPLIANCE_SUMMARIES[normativa] ??
    'Nivel de exposición regulatoria, contractual y exigencia de clientes B2B.'
  )
}
