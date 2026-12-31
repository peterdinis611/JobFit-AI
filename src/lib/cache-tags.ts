import { revalidateTag } from "next/cache";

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

function expireTag(tag: string) {
  revalidateTag(tag, { expire: 0 });
}

export function refreshProfileCache(userId: string) {
  expireTag(profileTag(userId));
  expireTag(dashboardTag(userId));
}

export function refreshAnalysesCache(userId: string, analysisId?: string) {
  expireTag(analysesTag(userId));
  expireTag(dashboardTag(userId));
  if (analysisId) expireTag(analysisTag(userId, analysisId));
}
