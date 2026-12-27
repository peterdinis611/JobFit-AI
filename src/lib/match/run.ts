import { analyzeMatch } from "@/lib/match/analyze";
import { storedLinkedInJobUrl } from "@/lib/linkedin-job";
import { refreshAnalysesCache, refreshProfileCache } from "@/lib/cache-tags";
import { getProfile, getResume, saveAnalysis, setActiveResume } from "@/lib/workspace";

export const MATCH_STAGES = ["resume", "compare", "save"] as const;
export type MatchStage = (typeof MATCH_STAGES)[number];

export type MatchInput = {
  jobTitle?: string;
  company?: string;
  jobText: string;
  jobUrl?: string;
  resumeId?: string;
};

export async function executeMatch(
  userId: string,
  input: MatchInput,
  onStage?: (stage: MatchStage) => void,
) {
  onStage?.("resume");
  const profile = await getProfile(userId);
  const resume = input.resumeId
    ? await getResume(userId, input.resumeId)
    : profile.resume;
  if (!resume?.text) {
    throw new Error("Save a resume first.");
  }
  if (input.resumeId) {
    await setActiveResume(userId, resume.id);
  }

  onStage?.("compare");
  const result = await analyzeMatch({
    cvText: resume.text,
    jobText: input.jobText,
    jobTitle: input.jobTitle,
    company: input.company,
  });

  onStage?.("save");
  const id = await saveAnalysis(userId, {
    resumeId: resume.id,
    jobTitle: input.jobTitle || result.roleTitle,
    company: input.company || result.company,
    jobUrl: storedLinkedInJobUrl(input.jobUrl),
    jobText: input.jobText,
    cvText: resume.text,
    score: result.score,
    verdict: result.verdict,
    result,
  });

  refreshProfileCache(userId);
  refreshAnalysesCache(userId, id);
  return id;
}
