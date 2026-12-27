"use server";

import { z } from "zod";
import { authAction } from "@/lib/safe-action";
import { fetchLinkedInJob } from "@/lib/linkedin-job-fetch";
import { assertRateLimit, RATE_LIMITS } from "@/lib/rate-limit";

const importSchema = z.object({
  url: z.string().trim().min(8, "Paste a LinkedIn job link.").max(500, "That link is too long."),
});

export const importLinkedInJobAction = authAction
  .inputSchema(importSchema)
  .action(async ({ parsedInput, ctx }) => {
    await assertRateLimit(
      `linkedin-import:${ctx.user.id}`,
      RATE_LIMITS.linkedinImport.limit,
      RATE_LIMITS.linkedinImport.windowMs,
    );

    const job = await fetchLinkedInJob(parsedInput.url);
    return {
      jobTitle: job.jobTitle,
      company: job.company,
      jobText: job.jobText,
      sourceUrl: job.sourceUrl,
    };
  });
