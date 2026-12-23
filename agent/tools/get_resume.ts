import { defineTool } from "eve/tools";
import { z } from "zod";
import { requirePrincipal } from "../lib/session-user";

export default defineTool({
  description: "Read the signed-in user's saved resume text and filename.",
  inputSchema: z.object({}),
  label: { start: () => "Reading resume" },
  async execute(_input, ctx) {
    const userId = requirePrincipal(ctx);
    const { getProfile } = await import("../../src/lib/workspace");
    const profile = await getProfile(userId);
    if (!profile.resume) return { hasResume: false };
    return {
      hasResume: true,
      filename: profile.resume.filename,
      text: profile.resume.text.slice(0, 12000),
    };
  },
});
