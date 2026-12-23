create table if not exists profiles (
  id uuid primary key,
  display_name text not null default '',
  cv_filename text not null default '',
  cv_text text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  job_title text not null default '',
  company text not null default '',
  job_text text not null,
  cv_text text not null,
  score integer not null,
  verdict text not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists analyses_user_created_idx
  on analyses (user_id, created_at desc);
