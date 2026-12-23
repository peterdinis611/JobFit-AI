import { scoreVerdict, type MatchResult } from "@/lib/match/score";

const STOP = new Set([
  "and",
  "the",
  "for",
  "with",
  "from",
  "that",
  "this",
  "your",
  "you",
  "role",
  "team",
  "work",
  "job",
  "plus",
  "years",
  "year",
  "app",
  "router",
  "system",
  "build",
  "built",
  "shipped",
  "junior",
  "developer",
  "developers",
  "accessible",
  "features",
  "interfaces",
  "requirements",
  "responsibilities",
]);

export const SKILLS = [
  "react",
  "typescript",
  "javascript",
  "next.js",
  "nextjs",
  "node",
  "python",
  "sql",
  "postgres",
  "playwright",
  "cypress",
  "figma",
  "design system",
  "accessibility",
  "aws",
  "docker",
  "git",
  "tailwind",
  "css",
  "html",
];

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

function words(text: string): string[] {
  return (normalize(text).match(/[a-z0-9+#.]{3,}/g) ?? [])
    .map((word) => word.replace(/^\.+|\.+$/g, ""))
    .filter((word) => word.length >= 3);
}

function keywords(text: string) {
  const normalized = normalize(text);
  const found = SKILLS.filter((skill) => normalized.includes(skill));
  const extra = words(text).filter(
    (word) => word.length >= 5 && !STOP.has(word) && !/^\d+$/.test(word),
  );
  return [...new Set([...found, ...extra])].slice(0, 20);
}

function hasTerm(haystack: string, term: string) {
  const normalized = normalize(haystack);
  if (normalized.includes(term)) return true;
  return words(haystack).some((word) => word.startsWith(term) || term.startsWith(word));
}

export function localMatch(input: {
  cvText: string;
  jobText: string;
  jobTitle?: string;
  company?: string;
}): MatchResult {
  const jobWords = keywords(input.jobText);
  const present = jobWords.filter((word) => hasTerm(input.cvText, word));
  const missing = jobWords.filter((word) => !hasTerm(input.cvText, word));
  const score = jobWords.length
    ? Math.round((present.length / jobWords.length) * 100)
    : 40;
  const verdict = scoreVerdict(score);
  const roleTitle = input.jobTitle?.trim() || "Job opening";
  const company = input.company?.trim() || "";

  const strengths = present
    .slice(0, 5)
    .map((word) => `The resume mentions "${word}", which the job also asks for.`);
  const gaps = missing.slice(0, 5).map((word) => ({
    skill: word,
    why: "The job mentions this and the resume does not show it yet.",
    howToClose: `If you have this skill, add a concrete project that uses "${word}".`,
  }));

  return {
    score,
    verdict,
    roleTitle,
    company,
    headline:
      verdict === "fit"
        ? "The resume and the job overlap enough to apply."
        : verdict === "partial"
          ? "Some requirements fit. Others are not visible on the resume yet."
          : "The job asks for things the resume does not currently prove.",
    summary:
      "This is a keyword comparison of the resume and the job. Full AI analysis starts when Vercel AI Gateway is available.",
    strengths: strengths.length
      ? strengths
      : ["The resume has readable text that can be compared with the job."],
    gaps,
    keywordsPresent: present.slice(0, 12),
    keywordsMissing: missing.slice(0, 12),
    cvFixes: (missing.slice(0, 4).length ? missing.slice(0, 4) : ["result"]).map(
      (word) =>
        missing.includes(word)
          ? `Add a resume line that ties "${word}" to a specific piece of work.`
          : "Add a measurable result to the strongest project.",
    ),
    improvements: (missing.slice(0, 4).length ? missing.slice(0, 4) : ["result"]).map(
      (word) =>
        missing.includes(word)
          ? `If you genuinely have "${word}" experience, prove it with one specific project or result.`
          : "Make the strongest project more credible with a measurable outcome.",
    ),
    keepAsIs: present.length
      ? present
          .slice(0, 4)
          .map((word) => `Keep the concrete "${word}" evidence because it directly matches this opening.`)
      : ["Keep the resume concise and easy to scan."],
    coverLetter: [
      `Hello${company ? `, I am applying to ${company}` : ""}${roleTitle ? ` for the ${roleTitle} role` : ""}.`,
      present.length
        ? `My resume overlaps with this job in: ${present.slice(0, 6).join(", ")}.`
        : "My resume has experience I can connect to this role with concrete examples.",
      missing.length
        ? `I also see ${missing.slice(0, 3).join(", ")} in the job. If those are essential, I can explain how I have used them or how I would close the gap.`
        : "The requirements in this job are already visible on my resume.",
      "Thank you for your time. I am happy to share more detail.",
    ].join("\n\n"),
  };
}
