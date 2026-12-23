import { updateTag } from "next/cache";

export function profileTag(userId: string) {
  return `profile:${userId}`;
}

export function analysesTag(userId: string) {
  return `analyses:${userId}`;
}

export function dashboardTag(userId: string) {
  return `dashboard:${userId}`;
}

export function analysisTag(userId: string, analysisId: string) {
  return `analysis:${userId}:${analysisId}`;
}

export function refreshProfileCache(userId: string) {
  updateTag(profileTag(userId));
  updateTag(dashboardTag(userId));
}

export function refreshAnalysesCache(userId: string, analysisId?: string) {
  updateTag(analysesTag(userId));
  updateTag(dashboardTag(userId));
  if (analysisId) updateTag(analysisTag(userId, analysisId));
}
