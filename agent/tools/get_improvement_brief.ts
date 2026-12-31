import { defineTool } from "eve/tools";
import { z } from "zod";
import { requirePrincipal } from "../lib/session-user";

export default defineTool({
  description:
    "Build a ranked improvement brief for one saved opening: must-fix gaps, missing keywords still absent from the resume, resume edits, and strengths to keep. Omit analysisId to use the latest opening.",
  inputSchema: z.object({
    analysisId: z.string().uuid().optional(),
  }),
  label: { start: () => "Building improvement brief" },
  async execute({ analysisId }, ctx) {
    const userId = requirePrincipal(ctx);
    const { getAnalysis, getProfile, listAnalyses } = await import("../../src/lib/workspace");
    const { buildImprovementBrief } = await import("../../src/lib/eve/improvement-brief");
    const profile = await getProfile(userId);
    if (!profile.resume?.text) {
      return { ready: false, reason: "No resume is saved yet." };
    }
    const id = analysisId ?? (await listAnalyses(userId))[0]?.id;
    if (!id) {
      return { ready: false, reason: "No analysis is saved yet." };
    }
    const analysis = await getAnalysis(userId, id);
    if (!analysis) {
      return { ready: false, reason: "That analysis is not in this workspace." };
    }
    const { matchSchema } = await import("../../src/lib/match/score");
    const parsed = matchSchema.safeParse(analysis.result);
    if (!parsed.success) {
      return { ready: false, reason: "That analysis is missing its saved comparison." };
    }
    return {
      ready: true,
      analysisId: analysis.id,
      ...buildImprovementBrief({
        resumeText: profile.resume.text,
        result: parsed.data,
        score: analysis.score,
        verdict: analysis.verdict,
        roleTitle: analysis.jobTitle,
        company: analysis.company,
      }),
    };
  },
});
