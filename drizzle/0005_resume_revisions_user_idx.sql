create index if not exists resume_revisions_user_resume_created_idx
  on resume_revisions (user_id, resume_id, created_at desc);
