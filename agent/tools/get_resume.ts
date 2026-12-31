import { defineTool } from "eve/tools";
import { z } from "zod";
import { requirePrincipal } from "../lib/session-user";

export default defineTool({
  description: "Read the signed-in user's saved resume filename, label, and text.",
  inputSchema: z.object({}),
  label: { start: () => "Reading resume" },
  async execute(_input, ctx) {
    const userId = requirePrincipal(ctx);
    const { getProfile } = await import("../../src/lib/workspace");
    const profile = await getProfile(userId);
    if (!profile.resume?.text) return { hasResume: false };
    return {
      hasResume: true,
      label: profile.resume.label,
      filename: profile.resume.filename,
      wordCount: profile.resume.text.trim().split(/\s+/).length,
      text: profile.resume.text.slice(0, 16000),
    };
  },
});
