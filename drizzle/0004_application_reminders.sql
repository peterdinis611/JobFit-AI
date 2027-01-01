alter table analyses
  add column if not exists follow_up_at timestamptz,
  add column if not exists interview_at timestamptz,
  add column if not exists deadline_at timestamptz;
