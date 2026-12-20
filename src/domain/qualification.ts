import type { BodyLine } from './emailHtml.js'

export const COMPANY_MIN_LENGTH = 2
export const COMPANY_MAX_LENGTH = 120
export const NOTES_MAX_LENGTH = 400

export const COMPANY_SIZES = ['under_25', '25_50', '51_150', '151_250', 'over_250'] as const
export type CompanySize = (typeof COMPANY_SIZES)[number]

export const ENVIRONMENT_OPTIONS = ['m365', 'google_workspace', 'hybrid_erp', 'other'] as const
export type WorkEnvironment = (typeof ENVIRONMENT_OPTIONS)[number]

export const PRIMARY_NEEDS = ['dlp_audit', 'compliance', 'automation', 'both'] as const
export type PrimaryNeed = (typeof PRIMARY_NEEDS)[number]

export interface BookingQualification {
  company: string
  companySize: CompanySize
  environment: WorkEnvironment
  primaryNeed: PrimaryNeed
  notes?: string
}

export interface QualificationSummary {
  status: 'QUALIFIED' | 'QUALIFIED_CUSTOM_STACK' | 'REVIEW'
  flags: string[]
  mxToolboxUrl: string
}

const QUALIFIED_SIZES = new Set<CompanySize>(['25_50', '51_150', '151_250'])
const CUSTOM_STACKS = new Set<WorkEnvironment>(['google_workspace', 'hybrid_erp'])
const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'hotmail.com',
  'hotmail.es',
  'outlook.com',
  'outlook.es',
  'live.com',
  'yahoo.com',
  'yahoo.es',
  'icloud.com',
  'proton.me',
  'protonmail.com',
])

const SIZE_LABELS: Record<CompanySize, string> = {
  under_25: '< 25 empleados',
  '25_50': '25-50 empleados',
  '51_150': '51-150 empleados',
  '151_250': '151-250 empleados',
  over_250: '> 250 empleados',
}

const ENVIRONMENT_LABELS: Record<WorkEnvironment, string> = {
  m365: 'Microsoft 365',
  google_workspace: 'Google Workspace',
  hybrid_erp: 'Entorno híbrido (nube + servidores propios / ERP)',
  other: 'Otro',
}

const NEED_LABELS: Record<PrimaryNeed, string> = {
  dlp_audit: 'Auditoría DLP / fuga de datos',
  compliance: 'Requisito de cliente, seguro ciber o NIS2',
  automation: 'Automatización segura de procesos',
  both: 'Ambos / evaluar prioridades',
}

function emailDomain(email: string): string {
  const idx = email.lastIndexOf('@')
  return idx >= 0
    ? email
        .slice(idx + 1)
        .trim()
        .toLowerCase()
    : ''
}

function collectFlags(domain: string, q: BookingQualification): string[] {
  const flags: string[] = []
  if (q.companySize === 'under_25') flags.push('<25')
  if (q.companySize === 'over_250') flags.push('>250')
  if (q.environment === 'other') flags.push('OTHER_STACK')
  if (domain && FREE_EMAIL_DOMAINS.has(domain)) flags.push('FREE_EMAIL')
  return flags
}

function resolveStatus(q: BookingQualification, flags: string[]): QualificationSummary['status'] {
  if (!QUALIFIED_SIZES.has(q.companySize) || flags.length > 0) return 'REVIEW'
  return CUSTOM_STACKS.has(q.environment) ? 'QUALIFIED_CUSTOM_STACK' : 'QUALIFIED'
}

export function evaluateQualification(
  email: string,
  q: BookingQualification
): QualificationSummary {
  const domain = emailDomain(email)
  const flags = collectFlags(domain, q)
  const status = resolveStatus(q, flags)
  const mxToolboxUrl = domain
    ? `https://mxtoolbox.com/SuperTool.aspx?action=mx%3a${encodeURIComponent(domain)}`
    : ''
  return { status, flags, mxToolboxUrl }
}

export function qualificationSubject(email: string, q: BookingQualification): string {
  const summary = evaluateQualification(email, q)
  const sizeLabel = SIZE_LABELS[q.companySize]
  if (summary.status === 'QUALIFIED') {
    return `[QUALIFIED] Nueva sesión: ${q.company} (${sizeLabel})`
  }
  if (summary.status === 'QUALIFIED_CUSTOM_STACK') {
    return `[QUALIFIED - STACK A MEDIDA] Nueva sesión: ${q.company} (${sizeLabel})`
  }
  const flagText = summary.flags.length > 0 ? `: ${summary.flags.join(', ')}` : ''
  return `[REVIEW${flagText}] Nueva sesión: ${q.company} (${sizeLabel})`
}

export function qualificationEmailRows(email: string, q: BookingQualification): BodyLine[] {
  const summary = evaluateQualification(email, q)
  const rows: BodyLine[] = [
    { label: 'Empresa', value: q.company },
    { label: 'Tamaño', value: SIZE_LABELS[q.companySize] },
    { label: 'Entorno principal', value: ENVIRONMENT_LABELS[q.environment] },
    { label: 'Motivo principal', value: NEED_LABELS[q.primaryNeed] },
  ]
  if (q.notes) rows.push({ label: 'Contexto', value: q.notes })
  if (summary.mxToolboxUrl) rows.push({ label: 'Verificar MX', value: summary.mxToolboxUrl })
  return rows
}
