-- English Chatter MVP Schema
-- Applied via Supabase MCP apply_migration

-- Registrations (parent + child info)
CREATE TABLE IF NOT EXISTS registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_name TEXT NOT NULL,
  child_name TEXT NOT NULL,
  child_age INTEGER NOT NULL,
  grade TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  preferred_contact_method TEXT NOT NULL CHECK (preferred_contact_method IN ('email', 'phone', 'both')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_registrations_email ON registrations(email);

-- Prompts for speech assessment
CREATE TABLE IF NOT EXISTS prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0
);

-- Recordings (audio + Azure raw result)
CREATE TABLE IF NOT EXISTS recordings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id UUID NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
  prompt_id UUID NOT NULL REFERENCES prompts(id),
  audio_storage_path TEXT NOT NULL,
  azure_raw_json JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recordings_registration_id ON recordings(registration_id);

-- Assessments (simplified scores + report)
CREATE TABLE IF NOT EXISTS assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recording_id UUID NOT NULL REFERENCES recordings(id) ON DELETE CASCADE UNIQUE,
  pronunciation_score NUMERIC(5,2),
  fluency_score NUMERIC(5,2),
  confidence_score NUMERIC(5,2),
  listening_score NUMERIC(5,2),
  transcript TEXT,
  strengths TEXT[],
  improvements TEXT[],
  learning_plan TEXT,
  report_pdf_path TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assessments_recording_id ON assessments(recording_id);

-- Seed prompts (run only if empty)
INSERT INTO prompts (text, display_order)
SELECT * FROM (VALUES
  ('My name is ___.', 1),
  ('I like red rabbits.', 2),
  ('The frog likes to play.', 3)
) AS v(text, display_order)
WHERE NOT EXISTS (SELECT 1 FROM prompts LIMIT 1);
