import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import {
  analysisTag,
  analysesTag,
  dashboardTag,
  profileTag,
} from "@/lib/cache-tags";
import {
  dashboardStatsFrom,
  getAnalysis as readAnalysis,
  getAnalysisPage as readAnalysisPage,
  getProfile as readProfile,
  getResumeFile as readResumeFile,
  getResumePdfPayload as readResumePdfPayload,
  getResumeWorkspace as readResumeWorkspace,
  listResumeRevisions as readResumeRevisions,
  listResumes as readResumes,
  readWorkspaceIndex,
} from "@/lib/workspace";

async function cachedProfile(userId: string) {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(profileTag(userId), dashboardTag(userId));
  return readProfile(userId);
}

async function cachedWorkspaceIndex(userId: string) {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(profileTag(userId), analysesTag(userId), dashboardTag(userId));
  return readWorkspaceIndex(userId);
}

async function cachedDisplayName(userId: string) {
  const index = await cachedWorkspaceIndex(userId);
  return index.displayName;
}

async function cachedDashboardProfile(userId: string) {
  const index = await cachedWorkspaceIndex(userId);
  return {
    displayName: index.displayName,
    resume: index.resume,
    resumes: index.resumes,
    onboarding: index.onboarding,
  };
}

async function cachedAnalyses(userId: string) {
  const index = await cachedWorkspaceIndex(userId);
  return index.analyses;
}

async function cachedDashboardStats(userId: string) {
  const [profile, items] = await Promise.all([
    cachedDashboardProfile(userId),
    cachedAnalyses(userId),
  ]);
  return dashboardStatsFrom(profile, items);
}

async function cachedResumeWorkspace(userId: string) {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(profileTag(userId), analysesTag(userId), dashboardTag(userId));
  return readResumeWorkspace(userId);
}

async function cachedAnalysis(userId: string, id: string) {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(analysisTag(userId, id), analysesTag(userId));
  return readAnalysis(userId, id);
}

async function cachedAnalysisPage(userId: string, id: string) {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(analysisTag(userId, id), analysesTag(userId));
  return readAnalysisPage(userId, id);
}

async function cachedResumes(userId: string) {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(profileTag(userId), dashboardTag(userId));
  return readResumes(userId);
}

async function cachedResumeRevisions(userId: string, resumeId: string) {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(profileTag(userId));
  return readResumeRevisions(userId, resumeId);
}

async function cachedResumeFile(userId: string, resumeId: string) {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(profileTag(userId), dashboardTag(userId));
  const file = await readResumeFile(userId, resumeId);
  if (!file) return null;
  return {
    filename: file.filename,
    mimeType: file.mimeType,
    text: file.text,
    label: file.label,
    bytesBase64: file.bytes ? Buffer.from(file.bytes).toString("base64") : null,
  };
}

async function cachedResumePdfPayload(userId: string, resumeId: string) {
  "use cache: remote";
  cacheLife("hours");
  cacheTag(profileTag(userId), dashboardTag(userId));
  const payload = await readResumePdfPayload(userId, resumeId);
  if (!payload) return null;
  return {
    source: payload.source,
    file: {
      filename: payload.file.filename,
      mimeType: payload.file.mimeType,
      text: payload.file.text,
      label: payload.file.label,
      bytesBase64: payload.file.bytes ? Buffer.from(payload.file.bytes).toString("base64") : null,
    },
  };
}

function restoreResumeFile(
  file: {
    filename: string;
    mimeType: string;
    text: string;
    label: string;
    bytesBase64: string | null;
  } | null,
) {
  if (!file) return null;
  return {
    filename: file.filename,
    mimeType: file.mimeType,
    text: file.text,
    label: file.label,
    bytes: file.bytesBase64 ? Uint8Array.from(Buffer.from(file.bytesBase64, "base64")) : null,
  };
}

export const getDisplayName = cache(cachedDisplayName);
export const getDashboardProfile = cache(cachedDashboardProfile);
export const getProfile = cache(cachedProfile);
export const getDashboardStats = cache(cachedDashboardStats);
export const listAnalyses = cache(cachedAnalyses);
export const getResumeWorkspace = cache(cachedResumeWorkspace);
export const getAnalysis = cache(cachedAnalysis);
export const getAnalysisPage = cache(cachedAnalysisPage);
export const listResumes = cache(cachedResumes);
export const listResumeRevisions = cache(cachedResumeRevisions);
export const getResumeFile = cache(async (userId: string, resumeId: string) =>
  restoreResumeFile(await cachedResumeFile(userId, resumeId)),
);
export const getResumePdfPayload = cache(async (userId: string, resumeId: string) => {
  const payload = await cachedResumePdfPayload(userId, resumeId);
  const file = restoreResumeFile(payload?.file ?? null);
  if (!payload || !file) return null;
  return { source: payload.source, file };
});
