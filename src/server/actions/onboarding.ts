"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { authAction } from "@/lib/safe-action";
import { refreshProfileCache } from "@/lib/cache-tags";
import { assertRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { normalizeDisplayName } from "@/lib/normalize";
import {
  careerStages,
  seniorities,
  situations,
  workModes,
} from "@/lib/onboarding/profile";
import {
  completeOnboarding,
  getProfile,
  saveJobSearchProfile,
  updateDisplayName,
} from "@/lib/workspace";

const list = z.array(z.string().trim().min(1).max(80)).max(8);

const personSchema = z.object({
  displayName: z
    .string()
    .transform(normalizeDisplayName)
    .pipe(z.string().min(1, "Enter a name.").max(80)),
  careerStage: z.enum(careerStages),
  situation: z.enum(situations),
  location: z.string().trim().max(80).optional(),
  languages: list.optional(),
});

const jobsSchema = z.object({
  targetRoles: list.min(1, "Add at least one role."),
  seniority: z.enum(seniorities),
  workModes: z.array(z.enum(workModes)).min(1, "Pick at least one work mode."),
  preferredLocations: list.optional(),
  industries: list.optional(),
  salaryNote: z.string().trim().max(80).optional(),
  priorities: z.string().trim().max(400).optional(),
  dealbreakers: z.string().trim().max(400).optional(),
});

export const savePersonOnboardingAction = authAction
  .inputSchema(personSchema)
  .action(async ({ parsedInput, ctx }) => {
    await assertRateLimit(`account:update:${ctx.user.id}`, RATE_LIMITS.account.limit, RATE_LIMITS.account.windowMs);
    await updateDisplayName(ctx.user.id, parsedInput.displayName);
    await saveJobSearchProfile(ctx.user.id, {
      careerStage: parsedInput.careerStage,
      situation: parsedInput.situation,
      location: parsedInput.location ?? "",
      languages: parsedInput.languages ?? [],
    });
    refreshProfileCache(ctx.user.id);
    redirect("/onboarding?step=jobs");
  });

export const saveJobsOnboardingAction = authAction
  .inputSchema(jobsSchema)
  .action(async ({ parsedInput, ctx }) => {
    await assertRateLimit(`account:update:${ctx.user.id}`, RATE_LIMITS.account.limit, RATE_LIMITS.account.windowMs);
    await saveJobSearchProfile(ctx.user.id, {
      targetRoles: parsedInput.targetRoles,
      seniority: parsedInput.seniority,
      workModes: parsedInput.workModes,
      preferredLocations: parsedInput.preferredLocations ?? [],
      industries: parsedInput.industries ?? [],
      salaryNote: parsedInput.salaryNote ?? "",
      priorities: parsedInput.priorities ?? "",
      dealbreakers: parsedInput.dealbreakers ?? "",
    });
    refreshProfileCache(ctx.user.id);
    const profile = await getProfile(ctx.user.id);
    redirect(profile.resume?.text ? "/onboarding?step=opening" : "/onboarding?step=resume");
  });

export const saveJobSearchSettingsAction = authAction
  .inputSchema(personSchema.merge(jobsSchema))
  .action(async ({ parsedInput, ctx }) => {
    await assertRateLimit(`account:update:${ctx.user.id}`, RATE_LIMITS.account.limit, RATE_LIMITS.account.windowMs);
    await updateDisplayName(ctx.user.id, parsedInput.displayName);
    await saveJobSearchProfile(ctx.user.id, {
      careerStage: parsedInput.careerStage,
      situation: parsedInput.situation,
      location: parsedInput.location ?? "",
      languages: parsedInput.languages ?? [],
      targetRoles: parsedInput.targetRoles,
      seniority: parsedInput.seniority,
      workModes: parsedInput.workModes,
      preferredLocations: parsedInput.preferredLocations ?? [],
      industries: parsedInput.industries ?? [],
      salaryNote: parsedInput.salaryNote ?? "",
      priorities: parsedInput.priorities ?? "",
      dealbreakers: parsedInput.dealbreakers ?? "",
    });
    refreshProfileCache(ctx.user.id);
    return { ok: true, notice: "Search profile saved." };
  });

export const finishOnboardingAction = authAction.action(async ({ ctx }) => {
  await completeOnboarding(ctx.user.id, false);
  refreshProfileCache(ctx.user.id);
  redirect("/dashboard");
});

export const skipOnboardingAction = authAction.action(async ({ ctx }) => {
  await completeOnboarding(ctx.user.id, true);
  refreshProfileCache(ctx.user.id);
  redirect("/dashboard");
});
