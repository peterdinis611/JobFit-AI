alter table profiles
  add column if not exists onboarding jsonb not null default '{}'::jsonb;
