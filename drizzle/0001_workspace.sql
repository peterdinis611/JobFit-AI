alter table profiles
  add column if not exists active_resume_id uuid;

create table if not exists resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  label text not null default 'Resume',
  filename text not null default '',
  text text not null default '',
  file_mime text not null default '',
  file_base64 text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists resumes_user_updated_idx
  on resumes (user_id, updated_at desc);

create table if not exists resume_revisions (
  id uuid primary key default gen_random_uuid(),
  resume_id uuid not null references resumes(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  filename text not null default '',
  text text not null default '',
  source text not null default 'save',
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists resume_revisions_resume_created_idx
  on resume_revisions (resume_id, created_at desc);

alter table analyses
  add column if not exists resume_id uuid references resumes(id) on delete set null,
  add column if not exists status text not null default 'saved',
  add column if not exists notes text not null default '',
  add column if not exists applied_at timestamptz;

insert into resumes (user_id, label, filename, text, created_at, updated_at)
select p.id, 'Resume', p.cv_filename, p.cv_text, p.created_at, p.updated_at
from profiles p
where length(p.cv_text) >= 80
  and not exists (
    select 1 from resumes r where r.user_id = p.id
  );

update profiles p
set active_resume_id = r.id
from resumes r
where r.user_id = p.id
  and p.active_resume_id is null
  and r.id = (
    select r2.id from resumes r2
    where r2.user_id = p.id
    order by r2.updated_at desc
    limit 1
  );

insert into resume_revisions (resume_id, user_id, filename, text, source, note)
select r.id, r.user_id, r.filename, r.text, 'migrate', 'Imported from the previous saved resume.'
from resumes r
where not exists (
  select 1 from resume_revisions v where v.resume_id = r.id
);
