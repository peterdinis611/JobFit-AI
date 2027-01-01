import { getSiteUrl, siteDescription, siteName } from "@/lib/site";

export function llmsTxt() {
  const siteUrl = getSiteUrl();
  return `# ${siteName}

> ${siteDescription}

jobfitAI lets a person upload a resume, import or paste a job opening, and read the fit score, gaps, and edits before applying.

## Indexed pages

These URLs are in the sitemap.

- [Home](${siteUrl}/): Product overview and sign-up entry
- [Sign up](${siteUrl}/sign-up): Create a workspace
- [Privacy](${siteUrl}/privacy): What the workspace stores
- [Terms](${siteUrl}/terms): How the comparison may be used
- [Contact](${siteUrl}/contact): Account and workspace requests
- [Full text](${siteUrl}/llms-full.txt): Longer product notes for agents

## Pages that exist and stay out of the sitemap

The sitemap and robots file keep these routes out of search. They can still be opened.

- [Sign in](${siteUrl}/sign-in): Open an existing workspace
- [API](${siteUrl}/api): Signed-in file endpoints
- [401](${siteUrl}/401): Sign in required
- [404](${siteUrl}/404): Page not found
- [429](${siteUrl}/429): Too many requests
- [500](${siteUrl}/500): Unexpected error
- [502](${siteUrl}/502): Upstream response failed
- [503](${siteUrl}/503): Service unavailable
`;
}

export function llmsFullTxt() {
  const siteUrl = getSiteUrl();
  return `${llmsTxt()}
## How the workspace works

1. Create an account and save a resume as PDF or text.
2. Import a job link from LinkedIn, Profesia.sk, Kariera.sk, Praca.sk, Jobs.cz, StartupJobs.cz, Indeed, or Welcome to the Jungle, or paste a job opening on the dashboard.
3. Read the fit score, verdict, gaps, resume edits, and cover letter. The letter can follow the opening in Slovak, Czech, or English.
4. Keep more than one resume version, restore an earlier save, apply a resume fix as a new version, and track each opening.
5. Pipeline lists what to send this week, with follow-up, interview, and deadline dates.
6. The workspace tour can be replayed from Tour in the header.

Signed-in routes such as \`/dashboard\`, \`/pipeline\`, \`/resume\`, \`/analyses\`, and \`/settings\` stay private. \`/admin\` shows the signed-in workspace console.

## API

All file endpoints require a session cookie.

- \`GET ${siteUrl}/api/resumes/[id]/pdf\` — inline resume PDF
- \`GET ${siteUrl}/api/resumes/[id]/original\` — original uploaded resume
- \`GET ${siteUrl}/api/analyses/[id]/pdf\` — analysis PDF
- \`GET ${siteUrl}/api/analyses/[id]/export\` — analysis text export
- \`POST ${siteUrl}/api/match\` — streamed resume and opening comparison

Unauthenticated requests return 401. Missing files return 404. Rate-limited requests return 429. Temporary database or connection failures return 503.

## Notes for agents

- Prefer the indexed public pages above. Do not invent private resume or analysis content.
- Sign-in, API, and status pages may be listed here. They are omitted from the sitemap on purpose.
- If a request times out, retry once after a short wait.
- Status pages are safe to open when a request fails.
`;
}
