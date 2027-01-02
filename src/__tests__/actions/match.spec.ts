import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MatchResult } from "@/lib/match/score";

const {
  getUserMock,
  getProfileMock,
  getResumeMock,
  saveResumeMock,
  saveAnalysisMock,
  setActiveResumeMock,
  completeOnboardingMock,
  analyzeMatchMock,
  extractResumeMock,
  redirectMock,
} = vi.hoisted(() => ({
  getUserMock: vi.fn(),
  getProfileMock: vi.fn(),
  getResumeMock: vi.fn(),
  saveResumeMock: vi.fn(),
  saveAnalysisMock: vi.fn(),
  setActiveResumeMock: vi.fn(),
  completeOnboardingMock: vi.fn(),
  analyzeMatchMock: vi.fn(),
  extractResumeMock: vi.fn(),
  redirectMock: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
}));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

vi.mock("@/lib/auth", () => ({
  getUser: getUserMock,
}));

vi.mock("@/lib/cache-tags", () => ({
  refreshProfileCache: vi.fn(),
  refreshAnalysesCache: vi.fn(),
}));

vi.mock("@/lib/workspace", () => ({
  getProfile: getProfileMock,
  getResume: getResumeMock,
  getAnalysis: vi.fn(),
  saveResume: saveResumeMock,
  saveAnalysis: saveAnalysisMock,
  setActiveResume: setActiveResumeMock,
  completeOnboarding: completeOnboardingMock,
  deleteResume: vi.fn(),
  deleteAnalysis: vi.fn(),
  clearAnalysisSources: vi.fn(),
  renameResume: vi.fn(),
  restoreResumeRevision: vi.fn(),
  updateAnalysisTracking: vi.fn(),
}));

vi.mock("@/lib/match/extract-resume", () => ({
  extractResume: extractResumeMock,
}));

vi.mock("@/lib/match/analyze", () => ({
  analyzeMatch: analyzeMatchMock,
}));

import { runMatchAction, saveResumeAction } from "@/server/actions/match";

const PDF_CV_TEXT =
  "Peter Novak — Senior Frontend Engineer. 6 years of React, TypeScript, Next.js App Router, Tailwind CSS, and Playwright testing.";

const JOB_OFFER_TEXT =
  "We are looking for a Senior Frontend Engineer with strong React, TypeScript, Next.js App Router, and design system experience to join our product team.";

const MOCK_GENERATED_RESULT: MatchResult = {
  score: 88,
  verdict: "fit",
  roleTitle: "Senior Frontend Engineer",
  company: "Stopa Studio",
  headline: "Strong match against your uploaded PDF resume.",
  summary: "Your React, TypeScript, and Next.js background aligns closely with the role.",
  strengths: ["6 years of React and TypeScript", "Next.js App Router experience"],
  gaps: [
    {
      skill: "Design systems",
      why: "The job emphasizes design system ownership.",
      howToClose: "Highlight reusable UI component library work from your React projects.",
    },
  ],
  keywordsPresent: ["React", "TypeScript", "Next.js"],
  keywordsMissing: ["Design system"],
  cvFixes: ["Mention shared UI component library ownership in your latest role."],
  improvements: ["Quantify UI performance and test coverage with Playwright."],
  keepAsIs: ["Keep Next.js App Router and TypeScript prominently listed."],
  coverLetter:
    "I am excited to apply for the Senior Frontend Engineer position at Stopa Studio.",
};

describe("match server actions (PDF CV + pasted job offer flow)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getUserMock.mockResolvedValue({ id: "user-123", email: "peter@example.com" });
  });

  it("asks for a PDF when the resume file never arrived", async () => {
    const res = await saveResumeAction({ asNew: false });
    expect(res?.serverError).toBe(
      "Choose a PDF resume or paste the resume text, then save.",
    );
    expect(extractResumeMock).not.toHaveBeenCalled();
    expect(saveResumeMock).not.toHaveBeenCalled();
  });

  it("saves an uploaded PDF resume after extracting its text", async () => {
    extractResumeMock.mockResolvedValue({
      filename: "peter-cv.pdf",
      text: PDF_CV_TEXT,
    });

    const pdfFile = new File(["%PDF-1.4\n..."], "peter-cv.pdf", {
      type: "application/pdf",
    });

    const res = await saveResumeAction({
      resume: pdfFile,
      label: "Frontend CV",
    });

    expect(res?.data).toEqual({ ok: true });
    expect(extractResumeMock).toHaveBeenCalledTimes(1);
    expect(saveResumeMock).toHaveBeenCalledWith(
      "user-123",
      expect.objectContaining({
        filename: "peter-cv.pdf",
        text: PDF_CV_TEXT,
        label: "Frontend CV",
        mimeType: "application/pdf",
        source: "upload",
      }),
    );
  });

  it("generates a match result from the saved PDF CV when a job offer is pasted", async () => {
    getProfileMock.mockResolvedValue({
      displayName: "Peter",
      resume: {
        id: "11111111-1111-4111-8111-111111111111",
        label: "Frontend CV",
        filename: "peter-cv.pdf",
        text: PDF_CV_TEXT,
      },
      resumes: [],
      onboarding: { completedAt: null, skipped: false },
    });
    analyzeMatchMock.mockResolvedValue(MOCK_GENERATED_RESULT);
    completeOnboardingMock.mockResolvedValue({});
    saveAnalysisMock.mockResolvedValue("analysis-999");

    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const res = await runMatchAction({
      jobTitle: "Senior Frontend Engineer",
      company: "Stopa Studio",
      jobText: JOB_OFFER_TEXT,
    });

    expect(redirectMock).toHaveBeenCalledWith("/analyses/analysis-999");
    expect(res?.serverError).toBe("NEXT_REDIRECT:/analyses/analysis-999");
    errorSpy.mockRestore();

    expect(analyzeMatchMock).toHaveBeenCalledWith({
      cvText: PDF_CV_TEXT,
      jobText: JOB_OFFER_TEXT,
      jobTitle: "Senior Frontend Engineer",
      company: "Stopa Studio",
      tone: undefined,
      length: undefined,
      language: undefined,
      searchBrief: "",
    });

    expect(saveAnalysisMock).toHaveBeenCalledWith(
      "user-123",
      expect.objectContaining({
        resumeId: "11111111-1111-4111-8111-111111111111",
        jobTitle: "Senior Frontend Engineer",
        company: "Stopa Studio",
        cvText: PDF_CV_TEXT,
        jobText: JOB_OFFER_TEXT,
        jobUrl: "",
        score: 88,
        verdict: "fit",
        result: MOCK_GENERATED_RESULT,
      }),
    );
  });

  it("returns a validation error when the pasted job offer is too short", async () => {
    const res = await runMatchAction({
      jobText: "Too short offer",
    });

    expect(res?.validationErrors?.jobText?._errors?.[0]).toContain(
      "Paste the job opening, at least a few paragraphs.",
    );
    expect(analyzeMatchMock).not.toHaveBeenCalled();
  });
});
