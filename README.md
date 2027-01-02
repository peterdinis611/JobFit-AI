# jobfitAI

jobfitAI compares a saved resume with a job opening and tells you whether they fit before you apply. The workspace keeps the score, gaps, resume edits, and a cover letter for each opening.

![jobfitAI landing page](docs/screenshots/landing.png)

## Screenshots

### Landing

The public page explains the three steps: save a resume, import or paste an opening, then read the fit. The sample on this page is not a real resume. The header switches English, Slovak, and Czech.

![Full landing page with the sample fit](docs/screenshots/landing-full.png)

![Language menu on the landing header](docs/screenshots/language-menu.png)

Light and dark themes use the same layout. The theme control sits in the header.

![Landing page in dark mode](docs/screenshots/landing-dark.png)

On a smaller screen the same page stacks the resume and opening fields, and the menu opens as a full sheet.

![Landing page on a phone](docs/screenshots/landing-mobile.png)

![Mobile menu](docs/screenshots/landing-mobile-menu.png)

### Accounts

Sign in, create an account, or request a reset link. Reset links expire after 15 minutes. After sign-out the app returns to the home page.

![Sign in](docs/screenshots/sign-in.png)

![Sign in in dark mode](docs/screenshots/sign-in-dark.png)

![Create account](docs/screenshots/sign-up.png)

![Forgot password](docs/screenshots/forgot-password.png)

![Reset password](docs/screenshots/reset-password.png)

![Expired reset link](docs/screenshots/reset-expired.png)

![Auth error after a failed reset link](docs/screenshots/auth-error.png)

### Email templates

Local preview of the confirm-signup, forgot-password, and reset-password messages. Sample addresses only.

![Auth email templates](docs/screenshots/email-preview.png)

### Status pages

Missing pages, signed-out workspace visits, rate limits, and service errors use the same card. Each one can retry or go back home.

![Not found](docs/screenshots/not-found.png)

![Sign in required](docs/screenshots/unauthorized.png)

![Too many requests](docs/screenshots/too-many-requests.png)

![Server error](docs/screenshots/server-error.png)

![Server error in dark mode](docs/screenshots/server-error-dark.png)

![Upstream service failed](docs/screenshots/bad-gateway.png)

![Workspace temporarily unavailable](docs/screenshots/unavailable.png)

### Legal pages

Privacy, terms, and contact sit in the public footer with the current year.

![Privacy](docs/screenshots/privacy.png)

![Terms](docs/screenshots/terms.png)

![Contact](docs/screenshots/contact.png)

### Workspace

After sign-in, Dashboard keeps the resume, the opening, and this week's sends. Pipeline is the daily board: saved, applied, interview, rejected. Resume accepts a PDF or pasted text. Analyses keep the score, edits, cover letter, and application dates.

## What it does

- Save a PDF resume or paste the resume text, keep more than one version, preview the file, and restore an earlier save.
- Import a public job link from LinkedIn, Profesia.sk, Kariera.sk, Praca.sk, Jobs.cz, StartupJobs.cz, Indeed, or Welcome to the Jungle, or paste the opening.
- Get a fit score, verdict (`Fits` / `Partial fit` / `Does not fit`), gaps, missing keywords, resume edits, and a cover letter. The letter can be direct, warm, or formal, short or long, and Slovak, Czech, or English.
- Ask the coach on the dashboard, resume, or analysis page what to improve. The answer uses that account's resume and saved analysis.
- Search, filter, compare, export, and delete analyses.
- Track application status, notes, applied date, follow-up, interview, and deadline. Pipeline lists what to send this week.
- Apply a resume fix onto the current file or save it as a new version.
- Remove the saved resume and job text from one analysis, or delete the whole result.

A PDF can be up to 4 MB. Other file types are rejected before save. Pasted resume text needs at least 80 characters.

## Workspace

| Path | What it is for |
| --- | --- |
| `/` | Public landing page |
| `/sign-up`, `/sign-in` | Create an account or sign in |
| `/onboarding` | Save the first resume and check the first opening |
| `/dashboard` | Upload or paste the resume, import an opening, run the comparison |
| `/pipeline` | This week's sends, follow-ups, interviews, and deadlines, plus the status board |
| `/resume` | Preview the PDF, inspect the text, manage versions |
| `/analyses` | History, search, filters, compare, delete |
| `/analyses/[id]` | One saved result, coach, PDF, tracking, cover letter rewrite |
| `/settings` | Name, email, password, delete the workspace |
| `/privacy`, `/terms`, `/contact` | Public legal and contact pages |

Unsigned visits to workspace pages go to sign-in. Each account sees only its own resume and analyses.

The first dashboard visit starts a workspace tour. **Tour** in the header plays it again. The landing page has its own short tour.

## Stack

- Next.js 16 App Router, React 19, TypeScript
- Supabase Auth and a private Storage bucket for resume PDFs
- Postgres through Drizzle when `DATABASE_URL` is set
- AI match through the Vercel AI Gateway, with a local comparison if the model call fails
- Eve coach for ranked resume advice
- Vitest, Node test runner, and Playwright

## Run

1. Copy `.env.example` to `.env.local` and add the Supabase keys.
2. If you have `DATABASE_URL`, run `pnpm db:push`. Without it, resumes and analyses stay in local `.data/fits`.
3. Create a private Supabase Storage bucket named `jobfitaibucket`, or set `SUPABASE_RESUME_BUCKET`. Resume files are stored as `{userId}/{resumeId}.pdf`.
4. In Supabase Auth, set Site URL to `http://localhost:3000` and add `http://localhost:3000/**` plus `http://localhost:3000/auth/callback` to Redirect URLs.
5. Built-in Supabase mail only sends to team addresses, and only a couple of messages an hour. For real delivery, add custom SMTP under Authentication.
6. Paste `emails/confirm-signup.html` into the Confirm signup template, and `emails/reset-password.html` into Reset password. `emails/forgot-password.html` is the same recovery mail with request-focused copy if you prefer that version. Preview them at `/email-preview`.
7. Reset links expire after 15 minutes. The app rejects a recovery session after that window. Email OTP expiration in Supabase also controls how long confirmation and recovery links stay valid on the server; keep it at 15 minutes or longer if signup confirmation should last more than a quarter hour.
8. Start the app:

```bash
pnpm dev
```

The app listens on [http://localhost:3000](http://localhost:3000). `pnpm eve:dev` starts the coach alone when you need it outside Next.js.

## Environment

Variables live in `.env.example`. Secrets belong only in `.env.local`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public Supabase key |
| `SUPABASE_RESUME_BUCKET` | Private PDF bucket, default `jobfitaibucket` |
| `DATABASE_URL` | Pooled Postgres URL |
| `DATABASE_POOL_MAX` | Optional workspace pool size, default 20 |
| `RATE_LIMIT_POOL_MAX` | Optional rate-limit pool size, default 4 |
| `MATCH_CONCURRENCY` | Optional concurrent comparisons per instance, default 6 |
| `RATE_LIMIT_STORE` | `postgres` or `memory`. Production defaults to the shared table |
| `AI_GATEWAY_API_KEY` | Needed only when Vercel OIDC is not available locally |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL, sitemap, and auth emails |
| `E2E_EMAIL`, `E2E_PASSWORD` | Optional signed-in Playwright flow |
| `TRUST_PROXY` | Set to `1` only when a reverse proxy overwrites forwarded IP headers |

## Accounts

Sign up and sign in go through Supabase Auth. A new account continues to `/onboarding` to save a resume and check the first opening. Later sign-in goes to the dashboard.

Each person sees only their own resume, files, and analyses. Sign out returns to the home page.

## Tests

```bash
pnpm test:all
pnpm test:smoke
pnpm test:e2e
```

`pnpm test:all` runs Vitest and the Node tests. `pnpm test:smoke` checks the live app: public pages, auth forms, unsigned workspace redirects, status codes, closed APIs, and security headers. Start `pnpm dev` first, or let Playwright reuse the server on port 3000. Signed-in smoke needs `E2E_EMAIL` and `E2E_PASSWORD`.

```bash
pnpm lint
pnpm build
```

## Project layout

```text
src/app/                 routes, status pages, APIs
src/components/          landing, workspace, analysis, resume, coach
src/lib/                 match, job import, resume checks, auth helpers
src/server/              database access and server actions
src/styles/              StyleX
agent/                   Eve coach instructions, tools, and skill
emails/                  Supabase auth templates
docs/screenshots/        README images
e2e/                     Playwright and HTTP smoke tests
architecture.md          runtime, data, auth, and match
design.md                live UI direction and tokens
```

## Data and privacy

Resume PDFs stay in the private bucket under the signed-in user's folder. Analysis text and scores stay in that user's workspace. Job import accepts only HTTPS links from the allowed boards, follows redirects that stay on those hosts, and rejects private network addresses.

Do not commit `.env.local`, resume files, or exported analyses.
