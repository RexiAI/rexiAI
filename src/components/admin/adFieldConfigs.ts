import type { AdFormValues } from './adFormCodec'

export interface FieldSpec {
  id: string
  key: keyof AdFormValues
  label: string
  placeholder?: string
  type?: string
  required?: boolean
  min?: string
  errorKey?: string
}

export const PRIMARY_FIELDS: readonly FieldSpec[] = [
  {
    id: 'ad-campaign',
    key: 'campaign_name',
    label: 'Campaña',
    placeholder: 'Auditoría IA – Madrid',
    required: true,
    errorKey: 'campaign_name',
  },
  {
    id: 'ad-start',
    key: 'start_date',
    label: 'Fecha inicio',
    type: 'date',
    required: true,
    errorKey: 'start_date',
  },
  { id: 'ad-end', key: 'end_date', label: 'Fecha fin', type: 'date', errorKey: 'end_date' },
  {
    id: 'ad-budget',
    key: 'budget_daily_eur',
    label: 'Presupuesto diario (€/día)',
    placeholder: '10,00 €/día',
  },
]

export const METRIC_FIELDS: readonly FieldSpec[] = [
  {
    id: 'ad-spend',
    key: 'spend_eur',
    label: 'Gasto total (€)',
    placeholder: '310,00',
    required: true,
    errorKey: 'spend_cents',
  },
  { id: 'ad-impressions', key: 'impressions', label: 'Impresiones', type: 'number', min: '0' },
  { id: 'ad-clicks', key: 'clicks', label: 'Clics', type: 'number', min: '0', errorKey: 'clicks' },
  { id: 'ad-leads', key: 'leads', label: 'Leads', type: 'number', min: '0' },
]

export const TEXT_FIELDS: readonly FieldSpec[] = [
  {
    id: 'ad-audience',
    key: 'audience',
    label: 'Audiencia',
    placeholder: '30–55 años, Madrid +25 km, interés Pequeñas empresas',
  },
  {
    id: 'ad-placements',
    key: 'placements',
    label: 'Ubicaciones',
    placeholder: 'Facebook + Instagram feed',
  },
  {
    id: 'ad-creative',
    key: 'creative',
    label: 'Creatividad',
    placeholder: 'Vídeo 15 s testimonio',
  },
]
