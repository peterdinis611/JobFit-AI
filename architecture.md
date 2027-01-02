# jobfitAI architecture

jobfitAI compares a saved resume with one job opening and stores the score, gaps, edits, and cover letter for that account.

## Runtime

| Layer | Choice |
| --- | --- |
| App | Next.js 16.5.3 App Router, React 19.3.1, TypeScript |
| Style | StyleX 0.19.2 via Babel + PostCSS. Tokens in CSS variables |
| Auth / files | Supabase Auth and a private Storage bucket |
| Data | Postgres through Drizzle when `DATABASE_URL` is set. Otherwise `.data/fits` |
| Match | Vercel AI Gateway, model `google/gemini-3.8-flash`. Local comparison if the model call fails |
| Coach | Eve agent in `agent/` |
| Lint | Biome |
| Tests | Vitest, Node test runner, Playwright |

`next.config.ts` enables `cacheComponents` and `partialPrefetching`. Read the installed Next docs in `node_modules/next/dist/docs/` before changing App Router code. `cacheComponents` forbids `new Date()` during prerender unless `await io()` ran first.

## Request path

`src/proxy.ts` runs first:

1. Reject ambiguous request framing
2. Send leftover `code` / `token_hash` to `/auth/callback` or `/auth/confirm`
3. Apply rate limits
4. Issue a CSP nonce
5. Persist `jobfit.locale`
6. Refresh the Supabase session when auth cookies exist and forward the verified user on internal request headers

Unsigned visits to workspace routes go to `/sign-in?next=...`. `/admin` goes to `/401`.

## Routes

| Group | Paths | Access |
| --- | --- | --- |
| Marketing | `/`, `/privacy`, `/terms`, `/contact` | Public, indexed |
| Auth | `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password` | Public |
| Onboarding | `/onboarding` | Signed in |
| Workspace | `/dashboard`, `/pipeline`, `/resume`, `/analyses`, `/analyses/[id]`, `/analyses/compare`, `/settings` | Signed in |
| Status | `/401`, `/404`, `/429`, `/500`, `/502`, `/503` | Public |
| Local | `/email-preview` | Dev preview of auth mail |

Root layout keeps `html lang="en"` so the shell can prerender. Request locale is applied later by `NonceProviders`. UI locales are `en`, `sk`, `cs`. Cookie: `jobfit.locale`. Cover-letter language is a separate `auto` / `en` / `sk` / `cs` choice.

A new account, and the first signup confirmation, go to `/onboarding` while the search brief is unfinished. Later sign-in, password reset, and an already signed-in visit to the auth pages go to `/dashboard`.

## Data

Schema: `src/server/db/schema.ts`. Migrations: `drizzle/`.

| Table | Owns |
| --- | --- |
| `profiles` | Account, active resume, onboarding jsonb |
| `resumes` | Resume text and optional PDF payload |
| `resume_revisions` | Earlier saves |
| `analyses` | One comparison, tracking dates, status |
| `rate_limits` | Shared counters |

Every workspace read or write goes through `withUserScope(userId)` in `src/server/db/user-scope.ts`. That transaction sets JWT claims and `role=authenticated` so RLS in `drizzle/0003_rls.sql` keeps rows on `auth.uid()`. Record ids must pass `isRecordId`.

SQL rules:

- Use Drizzle `eq` / `and` for lookups
- Raw SQL only through drizzle `sql` tagged templates
- Keep `postgres.js` on `prepare: false`
- List queries must not detoast `file_base64`. `hasFile` uses `fileMime <> ''`

Cached workspace loaders live in `src/server/db/queries.ts`. Read cookies outside the cache and pass `userId` in. Those loaders use `'use cache: remote'` so request-time dashboard, resume, analysis, and PDF reads survive reloads. Local and self-hosted runs keep that remote cache on disk in `.data/next-cache`, with a small process memory layer in the file handler. The handler reloads tag timestamps on each request so another instance can see invalidations. Vercel uses the platform remote handler. Writes expire the matching tags immediately.

The main Postgres pool defaults to 20 connections (`DATABASE_POOL_MAX`). Rate-limit writes use a separate pool of 4 (`RATE_LIMIT_POOL_MAX`) so a traffic spike cannot starve workspace queries. Expired `rate_limits` rows are pruned occasionally.

Without `DATABASE_URL`, the same workspace API writes JSON under `.data/fits`.

PDF files also go to the private bucket as `{userId}/{resumeId}.pdf`. Default bucket: `jobfitaibucket`.

## Match and import

`executeMatch` in `src/lib/match/run.ts`:

1. Wait for a match slot (`MATCH_CONCURRENCY`, default 6)
2. Load the chosen or active resume
3. Call `analyzeMatch`
4. Save the analysis

`analyzeMatch` asks the model for a `MatchResult`: score 0–100, verdict `fit` / `partial` / `miss`, gaps, keywords, resume fixes, cover letter. Verdict bands: fit from 75, partial from 50. The onboarding search brief may shape the letter and tips. It must not change the score.

Job import accepts HTTPS links from LinkedIn, Profesia.sk, Kariera.sk, Praca.sk, Jobs.cz, StartupJobs.cz, Indeed, and Welcome to the Jungle. Redirects must stay on those hosts. Private network addresses are rejected. Pasted openings and resumes need at least 80 characters. A PDF may be up to 4 MB.

Application status is `saved` | `applied` | `interview` | `rejected`. Reminders: `follow_up_at`, `interview_at`, `deadline_at`.

## Auth

Supabase session cookies, server client in `src/lib/supabase/server.ts`.

Recovery links expire after 15 minutes (`PASSWORD_RESET_TTL_MS`). Expiry uses `user.recovery_sent_at`. Templates: `emails/confirm-signup.html`, `emails/forgot-password.html`, `emails/reset-password.html`.

## Coach

Eve reads only the signed-in user's resume and analyses. Tools: `get_resume`, `list_analyses`, `get_analysis`, `get_improvement_brief`, `inspect_resume`. The coach must not invent experience.

## Security

- CSP nonce on scripts. Production styles use the nonce. Development allows `'unsafe-inline'` styles so the Next overlay can paint. `/email-preview` allows inline styles for `srcDoc`
- `connect-src` includes `'self'`, `blob:`, and the Supabase origin
- Rate limits include match 8 / 10 min, job import 10 / 10 min, burst 180 / 10 s, global 900 / min
- Each request checks process memory first. A local block returns immediately. Shared Postgres still enforces the same keys across instances
- Router prefetch GETs stay on process memory so a navigation burst does not write the shared table
- Over-limit browser navigations go to `/429?wait=`
- Workspace nav prefetches a route on hover. It does not full-prefetch every workspace page on mount

## Code map

```text
src/app/                 routes, status pages, APIs
src/components/          UI
src/styles/              StyleX
src/lib/                 match, import, i18n, auth helpers
src/server/              Drizzle access and server actions
agent/                   Eve coach
emails/                  Supabase templates
docs/screenshots/        README images
e2e/                     Playwright and HTTP smoke
```

## Commands

```bash
pnpm dev
pnpm lint
pnpm test:all
pnpm build
```

Secrets stay in `.env.local`. Do not commit resume files, exported analyses, or env files.
