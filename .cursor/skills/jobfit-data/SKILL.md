---
name: jobfit-data
description: Changes jobfitAI workspace data through Drizzle, RLS, withUserScope, and the local .data/fits fallback. Use when editing queries, schema, migrations, analyses, resumes, pipeline, settings persistence, or SQL.
---

# jobfitAI data

Read [architecture.md](../../../architecture.md) before changing persistence.

## Steps

1. Find the current loader or action in `src/lib/workspace.ts`, `src/server/db/queries.ts`, or `src/server/actions/`.
2. Keep every Postgres read and write inside `withUserScope(userId)`.
3. Validate record ids with `isRecordId`.
4. Prefer Drizzle `eq` / `and`. If raw SQL is required, use a drizzle `sql` tagged template.
5. If the schema changes, add a numbered file in `drizzle/` and keep RLS policies on the new table.
6. Invalidate the matching cache tags from `src/lib/cache-tags.ts`.
7. Run `pnpm test:all` for query or action changes. Add or update a focused test when the behavior is easy to pin down.

## Rules

- RLS policies scope rows to `auth.uid()`. A missing `withUserScope` call is a data leak.
- Do not select `file_base64` for list views. Use `fileMime <> ''` for `hasFile`.
- Read cookies outside the cache and pass `userId` into the cached function.
- Keep request-time workspace reads on `'use cache: remote'` in `src/server/db/queries.ts`.
- Local and self-hosted cache files stay in `.data/next-cache`. Keep hot entries inside that Next handler. Do not add a second workspace Map cache beside it.
- Workspace queries use `getDb`. Shared rate-limit writes use `getRateLimitDb`.
- Keep local `.data/fits` behavior working when `DATABASE_URL` is empty.
- Never print `DATABASE_URL`, cookies, user ids, or resume ids in logs or replies.

## Done when

- The signed-in account can only see its own rows
- Cache tags refresh after writes
- Tests that cover the changed query or action pass
