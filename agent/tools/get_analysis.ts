import { defineTool } from "eve/tools";
import { z } from "zod";
import { requirePrincipal } from "../lib/session-user";

export default defineTool({
  description:
    "Read one saved analysis for the signed-in user, including score, gaps, resume fixes, keywords, and a short job excerpt. Omit analysisId to use the latest opening.",
  inputSchema: z.object({
    analysisId: z.string().uuid().optional(),
  }),
  label: { start: () => "Reading analysis" },
  async execute({ analysisId }, ctx) {
    const userId = requirePrincipal(ctx);
    const { getAnalysis, listAnalyses } = await import("../../src/lib/workspace");
    const id = analysisId ?? (await listAnalyses(userId))[0]?.id;
    if (!id) return { found: false };
    const analysis = await getAnalysis(userId, id);
    if (!analysis) return { found: false };
    const { matchSchema } = await import("../../src/lib/match/score");
    const parsed = matchSchema.safeParse(analysis.result);
    return {
      found: true,
      id: analysis.id,
      jobTitle: analysis.jobTitle,
      company: analysis.company,
      score: analysis.score,
      verdict: analysis.verdict,
      headline: analysis.headline,
      status: analysis.status,
      result: parsed.success ? parsed.data : null,
      sourcesCleared: !analysis.jobText.trim() && !analysis.cvText.trim(),
      jobExcerpt: analysis.jobText.slice(0, 4000),
    };
  },
});
