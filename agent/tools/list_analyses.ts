import { defineTool } from "eve/tools";
import { z } from "zod";
import { requirePrincipal } from "../lib/session-user";

export default defineTool({
  description:
    "List the signed-in user's saved openings with id, title, company, score, verdict, and headline.",
  inputSchema: z.object({
    limit: z.number().int().min(1).max(20).optional(),
  }),
  label: { start: () => "Loading analyses" },
  async execute({ limit }, ctx) {
    const userId = requirePrincipal(ctx);
    const { listAnalyses } = await import("../../src/lib/workspace");
    const analyses = await listAnalyses(userId);
    return {
      count: analyses.length,
      analyses: analyses.slice(0, limit ?? 12).map((item) => ({
        id: item.id,
        jobTitle: item.jobTitle,
        company: item.company,
        score: item.score,
        verdict: item.verdict,
        headline: item.headline,
        status: item.status,
        createdAt: item.createdAt,
      })),
    };
  },
});
