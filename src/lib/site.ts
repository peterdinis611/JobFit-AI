export const siteName = "jobfitAI";

export const siteTitle = "jobfitAI — check if your resume fits the job";

export const siteDescription =
  "Upload a resume, import a job opening from LinkedIn, Profesia.sk, Kariera.sk, Praca.sk, Jobs.cz, StartupJobs.cz, Indeed, or Welcome to the Jungle, or paste the job text, and see the fit score, gaps, and edits before you apply.";

export const siteKeywords = [
  "jobfitAI",
  "resume match",
  "resume fit",
  "job opening",
  "CV fit",
  "resume analysis",
  "job fit score",
  "resume gaps",
  "cover letter",
  "job application",
];

export const siteUpdated = "2027-01-01";

export const siteYear = siteUpdated.slice(0, 4);

export function getSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");

  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (production) return `https://${production.replace(/\/$/, "")}`;

  const preview = process.env.VERCEL_URL?.trim();
  if (preview) return `https://${preview.replace(/\/$/, "")}`;

  return "http://localhost:3000";
}

export function absoluteUrl(path = "/") {
  const siteUrl = getSiteUrl();
  if (!path || path === "/") return siteUrl;
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}
