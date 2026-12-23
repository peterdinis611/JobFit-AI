import { defineTool } from "eve/tools";
import { z } from "zod";
import { requirePrincipal } from "../lib/session-user";

export default defineTool({
  description: "List the signed-in user's resume versus job analyses.",
  inputSchema: z.object({}),
  label: { start: () => "Loading analyses" },
  async execute(_input, ctx) {
    const userId = requirePrincipal(ctx);
    const { listAnalyses } = await import("../../src/lib/workspace");
    const analyses = await listAnalyses(userId);
    return {
      count: analyses.length,
      analyses: analyses.slice(0, 8),
    };
  },
});
