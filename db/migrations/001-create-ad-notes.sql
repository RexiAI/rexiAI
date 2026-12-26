-- Spec 031 Task 9/10 — admin ad notes table (Neon/Postgres).
-- Money is integer cents (EUR). Validation is mirrored in
-- src/domain/adNoteValidation.ts; these CHECKs are the database backstop.
CREATE TABLE IF NOT EXISTS ad_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_name text NOT NULL CHECK (char_length(campaign_name) BETWEEN 1 AND 120),
  objective text NOT NULL CHECK (objective IN ('AWARENESS', 'TRAFFIC', 'ENGAGEMENT', 'LEADS', 'SALES')),
  start_date date NOT NULL,
  end_date date CHECK (end_date IS NULL OR end_date >= start_date),
  audience text NOT NULL DEFAULT '' CHECK (char_length(audience) <= 500),
  placements text NOT NULL DEFAULT '' CHECK (char_length(placements) <= 200),
  budget_daily_cents integer CHECK (budget_daily_cents IS NULL OR budget_daily_cents >= 0),
  spend_cents integer NOT NULL CHECK (spend_cents >= 0),
  impressions integer NOT NULL DEFAULT 0 CHECK (impressions >= 0),
  clicks integer NOT NULL DEFAULT 0 CHECK (clicks >= 0),
  leads integer NOT NULL DEFAULT 0 CHECK (leads >= 0),
  creative text NOT NULL DEFAULT '' CHECK (char_length(creative) <= 500),
  learnings text NOT NULL DEFAULT '' CHECK (char_length(learnings) <= 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ad_notes_clicks_lte_impressions CHECK (clicks <= impressions)
);

CREATE INDEX IF NOT EXISTS ad_notes_start_date_idx ON ad_notes (start_date DESC);
