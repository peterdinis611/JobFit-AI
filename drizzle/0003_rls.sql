alter table profiles enable row level security;
alter table resumes enable row level security;
alter table resume_revisions enable row level security;
alter table analyses enable row level security;
alter table rate_limits enable row level security;

drop policy if exists profiles_own on profiles;
create policy profiles_own on profiles
  for all
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists resumes_own on resumes;
create policy resumes_own on resumes
  for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists resume_revisions_own on resume_revisions;
create policy resume_revisions_own on resume_revisions
  for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists analyses_own on analyses;
create policy analyses_own on analyses
  for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- This schema has no views. If a view is added later, it must use
-- security_invoker so row level security still applies to the caller.

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on table profiles, resumes, resume_revisions, analyses, rate_limits from anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    grant select, insert, update, delete on table profiles, resumes, resume_revisions, analyses to authenticated;
    revoke all on table rate_limits from authenticated;
  end if;
end $$;

revoke all on table rate_limits from public;
