import { analyzeMatch } from "@/lib/match/analyze";
import type { CoverLetterOptions } from "@/lib/cover-letter";
import { storedJobUrl } from "@/lib/job-import";
import { refreshAnalysesCache, refreshProfileCache } from "@/lib/cache-tags";
import { getProfile, getResume, saveAnalysis, setActiveResume } from "@/lib/workspace";
import { jobSearchBrief } from "@/lib/onboarding/profile";
import { withMatchSlot } from "@/lib/match/gate";

export const MATCH_STAGES = ["resume", "compare", "save"] as const;
export type MatchStage = (typeof MATCH_STAGES)[number];

export type MatchInput = {
  jobTitle?: string;
  company?: string;
  jobText: string;
  jobUrl?: string;
  resumeId?: string;
} & CoverLetterOptions;

export async function executeMatch(
  userId: string,
  input: MatchInput,
  onStage?: (stage: MatchStage) => void,
) {
  return withMatchSlot(async () => {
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
      tone: input.tone,
      length: input.length,
      language: input.language,
      searchBrief: jobSearchBrief(profile.onboarding),
    });

    onStage?.("save");
    const id = await saveAnalysis(userId, {
      resumeId: resume.id,
      jobTitle: input.jobTitle || result.roleTitle,
      company: input.company || result.company,
      jobUrl: storedJobUrl(input.jobUrl),
      jobText: input.jobText,
      cvText: resume.text,
      score: result.score,
      verdict: result.verdict,
      result,
    });

    refreshProfileCache(userId);
    refreshAnalysesCache(userId, id);
    return id;
  });
}
