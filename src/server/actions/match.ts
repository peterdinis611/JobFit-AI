"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { authAction } from "@/lib/safe-action";
import { analyzeMatch, rewriteCoverLetter } from "@/lib/match/analyze";
import { coverLanguages, coverLengths, coverTones } from "@/lib/cover-letter";
import { pastedResumeText } from "@/lib/resume/pasted-text";
import { stampDate } from "@/lib/week-queue";
import { withMatchSlot } from "@/lib/match/gate";
import { executeMatch } from "@/lib/match/run";
import { extractResume } from "@/lib/match/extract-resume";
import { RESUME_ERRORS } from "@/lib/resume/errors";
import { applicationStatuses } from "@/lib/application-status";
import { completeOnboarding, getAnalysis, getProfile, getResume } from "@/lib/workspace";
import { jobSearchBrief } from "@/lib/onboarding/profile";
import { refreshAnalysesCache, refreshProfileCache } from "@/lib/cache-tags";
import { assertRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import {
  clearAnalysisSources,
  deleteAnalysis,
  renameResume,
  restoreResumeRevision,
  saveAnalysis,
  saveResume,
  deleteResume,
  setActiveResume,
  updateAnalysisCoverLetter,
  updateAnalysisStatus,
  updateAnalysisTracking,
} from "@/lib/workspace";

const resumeFileSchema = z
  .custom<File>((value) => typeof File !== "undefined" && value instanceof File)
  .optional();

function resumeMimeType(file: File) {
  if (file.type) return file.type;
  return file.name.toLowerCase().endsWith(".pdf")
    ? "application/pdf"
    : "application/octet-stream";
}

const resumeSchema = z.object({
  resume: resumeFileSchema,
  resumeText: z.string().max(40000).optional(),
  label: z.string().trim().max(80).optional(),
  resumeId: z.uuid().optional(),
  asNew: z.boolean().optional(),
  after: z.enum(["onboarding"]).optional(),
});

const matchSchema = z.object({
  jobTitle: z.string().trim().max(120).optional(),
  company: z.string().trim().max(120).optional(),
  jobText: z
    .string()
    .trim()
    .min(80, "Paste the job opening, at least a few paragraphs.")
    .max(20000, "That job opening is too long."),
  jobUrl: z.string().trim().max(500).optional(),
  resumeId: z.uuid().optional(),
  tone: z.enum(coverTones).optional(),
  length: z.enum(coverLengths).optional(),
  language: z.enum(coverLanguages).optional(),
});

const deleteSchema = z.object({
  id: z.uuid(),
});

export const saveResumeAction = authAction
  .inputSchema(resumeSchema)
  .action(async ({ parsedInput, ctx }) => {
    await assertRateLimit(`resume:${ctx.user.id}`, RATE_LIMITS.resume.limit, RATE_LIMITS.resume.windowMs);
    const file = parsedInput.resume;
    const pasted = parsedInput.resumeText?.trim() ?? "";
    if ((!file || file.size === 0) && pasted.length < 80) {
      throw new Error(pasted ? RESUME_ERRORS.shortText : RESUME_ERRORS.missing);
    }

    if (file && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const mimeType = resumeMimeType(file);
      const extracted = await extractResume(
        new File([buffer], file.name, { type: mimeType }),
      );
      await saveResume(ctx.user.id, {
        ...extracted,
        label: parsedInput.label,
        resumeId: parsedInput.resumeId,
        asNew: parsedInput.asNew,
        mimeType: "application/pdf",
        fileBase64: buffer.toString("base64"),
        source: "upload",
        note: parsedInput.asNew ? "Saved as a new resume version." : "Replaced from an uploaded PDF.",
      });
    } else {
      const extracted = pastedResumeText(pasted);
      await saveResume(ctx.user.id, {
        ...extracted,
        label: parsedInput.label,
        resumeId: parsedInput.resumeId,
        asNew: parsedInput.asNew,
        mimeType: "text/plain",
        clearFile: true,
        source: "paste",
        note: parsedInput.asNew ? "Saved as a new pasted resume version." : "Replaced from pasted resume text.",
      });
    }

    refreshProfileCache(ctx.user.id);
    if (parsedInput.after === "onboarding") redirect("/onboarding?step=opening");
    return { ok: true };
  });

export const runMatchAction = authAction
  .inputSchema(matchSchema)
  .action(async ({ parsedInput, ctx }) => {
    await assertRateLimit(`match:${ctx.user.id}`, RATE_LIMITS.match.limit, RATE_LIMITS.match.windowMs);
    const id = await executeMatch(ctx.user.id, parsedInput);
    const profile = await getProfile(ctx.user.id);
    const onboarding = profile.onboarding ?? { completedAt: null, skipped: false };
    if (!onboarding.completedAt && !onboarding.skipped) {
      await completeOnboarding(ctx.user.id, false);
      refreshProfileCache(ctx.user.id);
    }
    redirect(`/analyses/${id}`);
  });

export const deleteAnalysisAction = authAction
  .inputSchema(deleteSchema)
  .action(async ({ parsedInput, ctx }) => {
    await deleteAnalysis(ctx.user.id, parsedInput.id);
    refreshAnalysesCache(ctx.user.id, parsedInput.id);
    return { ok: true };
  });

export const clearAnalysisSourcesAction = authAction
  .inputSchema(deleteSchema)
  .action(async ({ parsedInput, ctx }) => {
    await clearAnalysisSources(ctx.user.id, parsedInput.id);
    refreshAnalysesCache(ctx.user.id, parsedInput.id);
    return { ok: true };
  });

export const setActiveResumeAction = authAction
  .inputSchema(z.object({ resumeId: z.uuid() }))
  .action(async ({ parsedInput, ctx }) => {
    await setActiveResume(ctx.user.id, parsedInput.resumeId);
    refreshProfileCache(ctx.user.id);
    return { ok: true };
  });

export const deleteResumeAction = authAction
  .inputSchema(z.object({ resumeId: z.uuid() }))
  .action(async ({ parsedInput, ctx }) => {
    await deleteResume(ctx.user.id, parsedInput.resumeId);
    refreshProfileCache(ctx.user.id);
    return { ok: true };
  });

export const renameResumeAction = authAction
  .inputSchema(z.object({ resumeId: z.uuid(), label: z.string().trim().min(1).max(80) }))
  .action(async ({ parsedInput, ctx }) => {
    await renameResume(ctx.user.id, parsedInput.resumeId, parsedInput.label);
    refreshProfileCache(ctx.user.id);
    return { ok: true };
  });

export const restoreResumeRevisionAction = authAction
  .inputSchema(z.object({ revisionId: z.uuid() }))
  .action(async ({ parsedInput, ctx }) => {
    await restoreResumeRevision(ctx.user.id, parsedInput.revisionId);
    refreshProfileCache(ctx.user.id);
    return { ok: true };
  });

async function resumeForAnalysis(userId: string, analysisId: string) {
  const analysis = await getAnalysis(userId, analysisId);
  if (!analysis) throw new Error("That analysis is no longer available.");
  const profile = await getProfile(userId);
  const resume =
    (analysis.resumeId ? await getResume(userId, analysis.resumeId) : null) ??
    profile.resume;
  if (!resume?.text) throw new Error("Save a resume first.");
  return { analysis, resume };
}

function proposedResumeText(current: string, fix: string) {
  return current.includes(fix) ? current : `${current.trim()}\n\n${fix}`.slice(0, 40000);
}

export const previewResumeFixAction = authAction
  .inputSchema(z.object({ analysisId: z.uuid(), fix: z.string().trim().min(8).max(500) }))
  .action(async ({ parsedInput, ctx }) => {
    const { resume } = await resumeForAnalysis(ctx.user.id, parsedInput.analysisId);
    const fix = parsedInput.fix.trim();
    return {
      currentText: resume.text,
      nextText: proposedResumeText(resume.text, fix),
      alreadyApplied: resume.text.includes(fix),
    };
  });

export const applyResumeFixAction = authAction
  .inputSchema(
    z.object({
      analysisId: z.uuid(),
      fix: z.string().trim().min(8).max(500),
      asNew: z.boolean().optional(),
    }),
  )
  .action(async ({ parsedInput, ctx }) => {
    await assertRateLimit(`match:${ctx.user.id}`, RATE_LIMITS.match.limit, RATE_LIMITS.match.windowMs);
    const { analysis, resume } = await resumeForAnalysis(ctx.user.id, parsedInput.analysisId);

    const fix = parsedInput.fix.trim();
    const nextText = proposedResumeText(resume.text, fix);
    const asNew = Boolean(parsedInput.asNew);

    const savedId = await saveResume(ctx.user.id, {
      resumeId: resume.id,
      filename: resume.filename,
      text: nextText,
      label: asNew ? `${resume.label} · edited` : resume.label,
      asNew,
      source: "apply-fix",
      note: fix,
    });

    const profile = await getProfile(ctx.user.id);
    const id = await withMatchSlot(async () => {
      const result = await analyzeMatch({
        cvText: nextText,
        jobText: analysis.jobText,
        jobTitle: analysis.jobTitle,
        company: analysis.company,
        searchBrief: jobSearchBrief(profile.onboarding),
      });
      return saveAnalysis(ctx.user.id, {
        resumeId: savedId ?? resume.id,
        jobTitle: analysis.jobTitle,
        company: analysis.company,
        jobUrl: analysis.jobUrl,
        jobText: analysis.jobText,
        cvText: nextText,
        score: result.score,
        verdict: result.verdict,
        result,
      });
    });

    refreshProfileCache(ctx.user.id);
    refreshAnalysesCache(ctx.user.id, id);
    redirect(`/analyses/${id}`);
  });

export const updateAnalysisTrackingAction = authAction
  .inputSchema(
    z.object({
      id: z.uuid(),
      status: z.enum(applicationStatuses),
      notes: z.string().max(2000),
      appliedAt: z.string().optional(),
      followUpAt: z.string().optional(),
      interviewAt: z.string().optional(),
      deadlineAt: z.string().optional(),
    }),
  )
  .action(async ({ parsedInput, ctx }) => {
    await updateAnalysisTracking(ctx.user.id, parsedInput.id, {
      status: parsedInput.status,
      notes: parsedInput.notes.trim(),
      appliedAt: stampDate(parsedInput.appliedAt),
      followUpAt: stampDate(parsedInput.followUpAt),
      interviewAt: stampDate(parsedInput.interviewAt),
      deadlineAt: stampDate(parsedInput.deadlineAt),
    });
    refreshAnalysesCache(ctx.user.id, parsedInput.id);
    return { ok: true };
  });

export const updateAnalysisStatusAction = authAction
  .inputSchema(
    z.object({
      id: z.uuid(),
      status: z.enum(applicationStatuses),
    }),
  )
  .action(async ({ parsedInput, ctx }) => {
    await updateAnalysisStatus(ctx.user.id, parsedInput.id, parsedInput.status);
    refreshAnalysesCache(ctx.user.id, parsedInput.id);
    return { ok: true };
  });

export const regenerateCoverLetterAction = authAction
  .inputSchema(
    z.object({
      id: z.uuid(),
      tone: z.enum(coverTones).optional(),
      length: z.enum(coverLengths).optional(),
      language: z.enum(coverLanguages).optional(),
    }),
  )
  .action(async ({ parsedInput, ctx }) => {
    await assertRateLimit(`match:${ctx.user.id}`, RATE_LIMITS.match.limit, RATE_LIMITS.match.windowMs);
    const analysis = await getAnalysis(ctx.user.id, parsedInput.id);
    if (!analysis) throw new Error("That analysis is no longer available.");
    const profile = await getProfile(ctx.user.id);
    const coverLetter = await withMatchSlot(() =>
      rewriteCoverLetter({
        cvText: analysis.cvText,
        jobText: analysis.jobText,
        jobTitle: analysis.jobTitle,
        company: analysis.company,
        present: analysis.result.keywordsPresent,
        missing: analysis.result.keywordsMissing,
        tone: parsedInput.tone,
        length: parsedInput.length,
        language: parsedInput.language,
        searchBrief: jobSearchBrief(profile.onboarding),
      }),
    );
    await updateAnalysisCoverLetter(ctx.user.id, parsedInput.id, coverLetter);
    refreshAnalysesCache(ctx.user.id, parsedInput.id);
    return { ok: true, coverLetter };
  });
