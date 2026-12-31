import { defineTool } from "eve/tools";
import { z } from "zod";
import { requirePrincipal } from "../lib/session-user";

export default defineTool({
  description:
    "Inspect the signed-in user's resume for length, contact, work history, education, named skills, and measurable results.",
  inputSchema: z.object({}),
  label: { start: () => "Inspecting resume" },
  async execute(_input, ctx) {
    const userId = requirePrincipal(ctx);
    const { getProfile } = await import("../../src/lib/workspace");
    const { inspectResume } = await import("../../src/lib/resume/inspect");
    const profile = await getProfile(userId);
    if (!profile.resume?.text) return { hasResume: false };
    return {
      hasResume: true,
      ...inspectResume(profile.resume.text),
    };
  },
});
