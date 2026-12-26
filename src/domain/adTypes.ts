export const AD_OBJECTIVES = ['AWARENESS', 'TRAFFIC', 'ENGAGEMENT', 'LEADS', 'SALES'] as const

export type AdObjective = (typeof AD_OBJECTIVES)[number]

export interface AdNoteFields {
  campaign_name: string
  objective: AdObjective
  start_date: string
  end_date: string | null
  audience: string
  placements: string
  budget_daily_cents: number | null
  spend_cents: number
  impressions: number
  clicks: number
  leads: number
  creative: string
  learnings: string
}

export interface AdNote extends AdNoteFields {
  id: string
  created_at: string
  updated_at: string
}
