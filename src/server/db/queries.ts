import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import {
  analysisTag,
  analysesTag,
  dashboardTag,
  profileTag,
} from "@/lib/cache-tags";
import {
  getAnalysis as readAnalysis,
  getDashboardStats as readDashboardStats,
  getProfile as readProfile,
  getResumeFile as readResumeFile,
  listAnalyses as readAnalyses,
  listResumeRevisions as readResumeRevisions,
  listResumes as readResumes,
} from "@/lib/workspace";

async function cachedProfile(userId: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(profileTag(userId), dashboardTag(userId));
  return readProfile(userId);
}

async function cachedDashboardStats(userId: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(profileTag(userId), analysesTag(userId), dashboardTag(userId));
  return readDashboardStats(userId);
}

async function cachedAnalyses(userId: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(analysesTag(userId), dashboardTag(userId));
  return readAnalyses(userId);
}

async function cachedAnalysis(userId: string, id: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(analysisTag(userId, id), analysesTag(userId));
  return readAnalysis(userId, id);
}

async function cachedResumes(userId: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(profileTag(userId), dashboardTag(userId));
  return readResumes(userId);
}

async function cachedResumeRevisions(userId: string, resumeId: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(profileTag(userId));
  return readResumeRevisions(userId, resumeId);
}

export const getProfile = cache(cachedProfile);
export const getDashboardStats = cache(cachedDashboardStats);
export const listAnalyses = cache(cachedAnalyses);
export const getAnalysis = cache(cachedAnalysis);
export const listResumes = cache(cachedResumes);
export const listResumeRevisions = cache(cachedResumeRevisions);
export const getResumeFile = readResumeFile;
