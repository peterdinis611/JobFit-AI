import { generateText, NoObjectGeneratedError, NoOutputGeneratedError, Output } from "ai";
import {
  coverLetterPrompt,
  localCoverLetter,
  type CoverLetterOptions,
} from "@/lib/cover-letter";
import { localMatch } from "@/lib/match/local";
import { matchSchema, scoreVerdict, type MatchResult } from "@/lib/match/score";
import {
  isMatchTimeoutError,
  MATCH_TIMEOUT_MESSAGE,
  MATCH_TIMEOUT_MS,
} from "@/lib/match/timeout";

const MODEL = "google/gemini-3.8-flash";

export async function analyzeMatch(input: {
  cvText: string;
  jobText: string;
  jobTitle?: string;
  company?: string;
  searchBrief?: string;
} & CoverLetterOptions): Promise<MatchResult> {
  try {
    const { output } = await generateText({
      model: MODEL,
      abortSignal: AbortSignal.timeout(MATCH_TIMEOUT_MS),
      output: Output.object({
        name: "ResumeJobMatch",
        description: "Comparison of a resume against a job opening",
        schema: matchSchema,
      }),
      prompt: [
        "You are a strict but fair career analyst. Write the analysis in English.",
        "Compare the resume with the job. Judge only what is in the texts.",
        "Do not invent experience, companies, years, or skills that are not on the resume.",
        "score is 0 to 100 based on real overlap between requirements and proven experience.",
        "verdict: fit from 75, partial from 50, otherwise miss.",
        coverLetterPrompt(input, input.jobText),
        "cvFixes should be concrete sentences for adapting the resume to this job.",
        "improvements should be prioritized, specific tips that improve this resume for this job.",
        "keepAsIs should name strong parts of the resume that should not be removed or weakened.",
        "Never recommend adding an unproven skill. Say to add it only if the candidate truly has it.",
        input.jobTitle ? `Role title from the user: ${input.jobTitle}` : "",
        input.company ? `Company from the user: ${input.company}` : "",
        input.searchBrief
          ? `Candidate search brief. Do not change the score from this. Use it only for cover-letter angle and improvement tips:\n${input.searchBrief}`
          : "",
        "--- RESUME ---",
        input.cvText.slice(0, 30000),
        "--- JOB ---",
        input.jobText.slice(0, 20000),
      ]
        .filter(Boolean)
        .join("\n"),
    });

    const parsed = matchSchema.parse(output);
    return {
      ...parsed,
      verdict: scoreVerdict(parsed.score),
      roleTitle: parsed.roleTitle || input.jobTitle || "Job opening",
      company: parsed.company || input.company || "",
    };
  } catch (error) {
    if (isMatchTimeoutError(error)) {
      throw new Error(MATCH_TIMEOUT_MESSAGE);
    }
    if (NoObjectGeneratedError.isInstance(error) || NoOutputGeneratedError.isInstance(error)) {
      return localMatch(input);
    }
    console.error("AI match failed, using local comparison", error);
    return localMatch(input);
  }
}

export async function rewriteCoverLetter(input: {
  cvText: string;
  jobText: string;
  jobTitle?: string;
  company?: string;
  searchBrief?: string;
  present?: string[];
  missing?: string[];
} & CoverLetterOptions) {
  try {
    const { text } = await generateText({
      model: MODEL,
      abortSignal: AbortSignal.timeout(MATCH_TIMEOUT_MS),
      prompt: [
        "Write only the cover letter. No heading, no commentary.",
        coverLetterPrompt(input, input.jobText),
        input.jobTitle ? `Role title: ${input.jobTitle}` : "",
        input.company ? `Company: ${input.company}` : "",
        input.searchBrief ? `Candidate search brief:\n${input.searchBrief}` : "",
        "--- RESUME ---",
        input.cvText.slice(0, 30000),
        "--- JOB ---",
        input.jobText.slice(0, 20000),
      ]
        .filter(Boolean)
        .join("\n"),
    });
    const letter = text.trim();
    if (letter.length < 40) throw new Error("empty letter");
    return letter.slice(0, 4000);
  } catch (error) {
    if (isMatchTimeoutError(error)) {
      throw new Error(MATCH_TIMEOUT_MESSAGE);
    }
    return localCoverLetter({
      roleTitle: input.jobTitle || "Job opening",
      company: input.company || "",
      present: input.present ?? [],
      missing: input.missing ?? [],
      options: input,
      jobText: input.jobText,
    });
  }
}
