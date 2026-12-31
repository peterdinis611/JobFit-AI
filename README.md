# JobFit-AI

Dashboard for comparing a resume with a job opening. Next.js, Supabase, and AI.

## What it does

- Upload a resume as PDF, DOCX, TXT, or paste the text.
- Import a job link from LinkedIn, Profesia.sk, Jobs.cz, or StartupJobs.cz, or paste a job opening.
- Get a fit score, verdict, gaps, resume edits, and a cover letter.
- Keep the history, filter it, and delete old analyses.

## Run

1. Add the Supabase keys to `.env.local`.
2. If you have `DATABASE_URL`, run `pnpm db:push`. Without it, resumes and analyses stay in local `.data/fits`.
3. In Supabase Auth, set Site URL to `http://localhost:3000` and add `http://localhost:3000/**` plus `http://localhost:3000/auth/callback` to Redirect URLs.
4. Built-in Supabase mail only sends to team addresses, and only a couple of messages an hour. For real delivery, add custom SMTP under Authentication.
5. Paste `emails/confirm-signup.html` into the Confirm signup template, and `emails/reset-password.html` into Reset password. Preview them at `/email-preview`.
6. `pnpm dev`

Variables live in `.env.example`. Secrets belong only in `.env.local`.

## Tests

```bash
pnpm test:all
pnpm test:smoke
pnpm test:e2e
```

`pnpm test:smoke` checks the live app: public pages, auth forms, unsigned workspace redirects, status codes, closed APIs, and security headers. Start `pnpm dev` first, or let Playwright reuse the server on port 3000. Signed-in smoke needs `E2E_EMAIL` and `E2E_PASSWORD`.

## Accounts

Sign up and sign in go through Supabase Auth. A new account continues to `/onboarding` to save a resume and check the first opening. Returning accounts with a saved resume go to the dashboard. Each person sees only their own resume and analyses. The first dashboard visit starts a short workspace tour; Tour in the header plays it again.
