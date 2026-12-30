"use server";

import { z } from "zod";
import { authAction } from "@/lib/safe-action";
import { fetchImportedJob } from "@/lib/job-import";
import { INVALID_JOB_LINK } from "@/lib/job-board";
import { assertRateLimit, RATE_LIMITS } from "@/lib/rate-limit";

const importSchema = z.object({
  url: z.string().trim().min(8, INVALID_JOB_LINK).max(500, "That link is too long."),
});

export const importJobAction = authAction.inputSchema(importSchema).action(async ({ parsedInput, ctx }) => {
  await assertRateLimit(
    `job-import:${ctx.user.id}`,
    RATE_LIMITS.jobImport.limit,
    RATE_LIMITS.jobImport.windowMs,
  );

  const job = await fetchImportedJob(parsedInput.url);
  return {
    jobTitle: job.jobTitle,
    company: job.company,
    jobText: job.jobText,
    sourceUrl: job.sourceUrl,
  };
});

export const importLinkedInJobAction = importJobAction;
