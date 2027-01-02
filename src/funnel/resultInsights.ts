import type { FunnelAnswers } from './quizQuestions'

export type DiagnosticPointId = 'entorno' | 'control' | 'motivo'

export interface DiagnosticPoint {
  readonly id: DiagnosticPointId
  readonly label: string
  readonly detail: string
}

const ENTORNO_DETAILS: Readonly<Record<string, string>> = {
  m365: 'Microsoft 365 (Teams, SharePoint, OneDrive y Outlook) concentra el mayor riesgo de enlaces abiertos y salidas de archivos confidenciales sin control.',
  mixto:
    'Un entorno mixto (Microsoft 365 y Google Workspace) multiplica los puntos ciegos entre permisos, enlaces compartidos y herramientas externas.',
  google:
    'Google Workspace (Drive, Gmail y Docs) requiere revisar permisos de enlaces externos, descargas y envíos fuera del dominio corporativo.',
}

const CONTROL_DETAILS: Readonly<Record<string, string>> = {
  sin_controles:
    'El uso de IA pública, WhatsApp o correo personal con archivos internos sin bloqueo técnico es el foco prioritario a cerrar.',
  uso_informal:
    'Sin visibilidad ni alertas sobre envíos informales a IA pública o canales externos, las fugas pasan desapercibidas cada semana.',
  politica_papel:
    'Una norma en papel sin bloqueo técnico real no frena la copia de documentos confidenciales hacia herramientas externas.',
  controlado:
    'Aunque existen políticas DLP activas, conviene verificar excepciones, enlaces heredados y nuevos flujos con IA generativa.',
}

const MOTIVO_CLAUSES: Readonly<Record<string, string>> = {
  exigencia_normativa:
    'La presión normativa o de clientes (ISO 27001, NIS2, ENS o RGPD) exige evidencias técnicas trazables',
  contratos_sensibles:
    'Proteger contratos sensibles, salidas de personal clave y el despliegue seguro de Copilot requiere controles previos',
  preventivo:
    'Abordarlo de forma preventiva permite ordenar permisos y controles antes de un incidente',
  ninguna: 'Evaluar la exposición real ayuda a dimensionar el riesgo antes de decidir prioridades',
}

const URGENCIA_CLAUSES: Readonly<Record<string, string>> = {
  'cuanto-antes': 'con horizonte inmediato (próximos 30 días)',
  '3-meses': 'con horizonte de los próximos 2–3 meses',
  'este-ano': 'con horizonte a lo largo de este año',
  mirando: 'sin fecha límite cerrada por ahora',
}

function lookup(table: Readonly<Record<string, string>>, key: string | undefined): string {
  if (!key || !Object.hasOwn(table, key)) {
    return ''
  }
  return table[key]
}

function buildMotivoDetail(motivo: string, urgencia: string): string {
  if (motivo && urgencia) {
    return `${motivo}, ${urgencia}.`
  }
  if (motivo) {
    return `${motivo}.`
  }
  if (urgencia) {
    return `Horizonte previsto: ${urgencia}.`
  }
  return ''
}

function toPoint(
  id: DiagnosticPointId,
  label: string,
  detail: string
): DiagnosticPoint | undefined {
  return detail ? { id, label, detail } : undefined
}

export function buildDiagnosticPoints(
  answers: FunnelAnswers | undefined
): readonly DiagnosticPoint[] {
  if (!answers) {
    return []
  }
  const motivoDetail = buildMotivoDetail(
    lookup(MOTIVO_CLAUSES, answers.normativa_brechas),
    lookup(URGENCIA_CLAUSES, answers.urgencia)
  )
  const candidates = [
    toPoint('entorno', 'Entorno evaluado', lookup(ENTORNO_DETAILS, answers.entorno)),
    toPoint(
      'control',
      'Control de IA y fuga de datos',
      lookup(CONTROL_DETAILS, answers.ia_confidencial)
    ),
    toPoint('motivo', 'Prioridad y horizonte', motivoDetail),
  ]
  return candidates.filter((point): point is DiagnosticPoint => point !== undefined)
}
