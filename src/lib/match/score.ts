import { z } from "zod";

export const verdicts = ["fit", "partial", "miss"] as const;
export type Verdict = (typeof verdicts)[number];

const legacyVerdicts: Record<string, Verdict> = {
  sedi: "fit",
  ciastocne: "partial",
  nesedi: "miss",
  fit: "fit",
  partial: "partial",
  miss: "miss",
};

export const matchSchema = z.object({
  score: z.number().int().min(0).max(100),
  verdict: z.enum(verdicts),
  roleTitle: z.string(),
  company: z.string(),
  headline: z.string(),
  summary: z.string(),
  strengths: z.array(z.string()).min(1).max(6),
  gaps: z
    .array(
      z.object({
        skill: z.string(),
        why: z.string(),
        howToClose: z.string(),
      }),
    )
    .max(6),
  keywordsPresent: z.array(z.string()).max(12),
  keywordsMissing: z.array(z.string()).max(12),
  cvFixes: z.array(z.string()).min(1).max(8),
  improvements: z.array(z.string()).min(1).max(6),
  keepAsIs: z.array(z.string()).min(1).max(6),
  coverLetter: z.string(),
});

export type MatchResult = z.infer<typeof matchSchema>;

export function resultImprovements(result: MatchResult) {
  return result.improvements?.length
    ? result.improvements
    : result.cvFixes.slice(0, 4);
}

export function resultKeepAsIs(result: MatchResult) {
  return result.keepAsIs?.length
    ? result.keepAsIs
    : result.strengths.slice(0, 4);
}

export function normalizeVerdict(value: string): Verdict {
  return legacyVerdicts[value] ?? "miss";
}

export function verdictLabel(verdict: Verdict) {
  if (verdict === "fit") return "Fits";
  if (verdict === "partial") return "Partial fit";
  return "Does not fit";
}

export function scoreVerdict(score: number): Verdict {
  if (score >= 75) return "fit";
  if (score >= 50) return "partial";
  return "miss";
}
