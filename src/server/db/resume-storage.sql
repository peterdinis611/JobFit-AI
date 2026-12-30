-- Private resume PDFs in jobfitaibucket. Each object lives at {user_id}/{resume_id}.pdf.
update storage.buckets
set
  public = false,
  file_size_limit = 4194304,
  allowed_mime_types = array['application/pdf']::text[]
where id = 'jobfitaibucket';

drop policy if exists "jobfit resume read own" on storage.objects;
drop policy if exists "jobfit resume insert own" on storage.objects;
drop policy if exists "jobfit resume update own" on storage.objects;
drop policy if exists "jobfit resume delete own" on storage.objects;

create policy "jobfit resume read own"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'jobfitaibucket'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "jobfit resume insert own"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'jobfitaibucket'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "jobfit resume update own"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'jobfitaibucket'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'jobfitaibucket'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "jobfit resume delete own"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'jobfitaibucket'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);
