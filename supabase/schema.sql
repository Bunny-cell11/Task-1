
-- Lead source options
CREATE TYPE lead_source AS ENUM (
  'website',
  'instagram',
  'facebook',
  'phone',
  'referral'
);

-- Lead status options
CREATE TYPE lead_status AS ENUM (
  'new',
  'contacted',
  'qualified',
  'closed_won',
  'closed_lost'
);

-- Main leads table
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  email TEXT,
  source lead_source NOT NULL,
  budget NUMERIC(12, 2) CHECK (budget IS NULL OR budget >= 0),
  looking_for TEXT,
  status lead_status NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Notes are stored separately to preserve history
CREATE TABLE lead_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  note TEXT NOT NULL CHECK (LENGTH(TRIM(note)) > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Update timestamp automatically
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER leads_updated_at
BEFORE UPDATE ON leads
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

-- Indexes for filtering and pagination
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_source ON leads(source);
CREATE INDEX idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX idx_lead_notes_lead_id ON lead_notes(lead_id);

-- Enable row-level security
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_notes ENABLE ROW LEVEL SECURITY;