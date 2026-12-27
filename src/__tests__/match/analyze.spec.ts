import { beforeEach, describe, expect, it, vi } from "vitest";

const { generateTextMock } = vi.hoisted(() => ({
  generateTextMock: vi.fn(),
}));

vi.mock("ai", () => ({
  generateText: generateTextMock,
  Output: {
    object: vi.fn((config: unknown) => config),
  },
  NoObjectGeneratedError: {
    isInstance: (err: unknown) =>
      err instanceof Error && err.name === "NoObjectGeneratedError",
  },
  NoOutputGeneratedError: {
    isInstance: (err: unknown) =>
      err instanceof Error && err.name === "NoOutputGeneratedError",
  },
}));

import { analyzeMatch } from "@/lib/match/analyze";
import { matchSchema } from "@/lib/match/score";

const CV_FROM_PDF = `
Peter Novak — Full-Stack Developer
5 years of experience with TypeScript, React, Next.js, Node.js, and PostgreSQL.
Led migration to Next.js App Router and reduced bundle size by 30%.
`;

const PASTED_JOB_OFFER = `
Senior Full-Stack Engineer at NordicTech
Requirements:
- Strong TypeScript, React, and Next.js App Router experience
- Backend APIs with Node.js and PostgreSQL
- Experience with Docker and Kubernetes in production
`;

describe("analyzeMatch (Eve / AI generation from PDF CV + job offer)", () => {
  beforeEach(() => {
    generateTextMock.mockReset();
  });

  it("generates a structured match result grounded in the PDF CV and pasted job offer", async () => {
    generateTextMock.mockResolvedValue({
      output: {
        score: 81,
        verdict: "partial", // intentionally mismatched to verify scoreVerdict normalization (>= 75 -> fit)
        roleTitle: "Senior Full-Stack Engineer",
        company: "NordicTech",
        headline: "Strong match on Next.js, TypeScript, and PostgreSQL.",
        summary: "Your PDF resume covers the core TypeScript/Next.js stack, with minor DevOps gaps.",
        strengths: [
          "5 years with TypeScript, React, and Next.js App Router",
          "Proven PostgreSQL and Node.js backend experience",
        ],
        gaps: [
          {
            skill: "Kubernetes",
            why: "The opening asks for Kubernetes in production.",
            howToClose: "Mention any container orchestration or deployment workflow if applicable.",
          },
        ],
        keywordsPresent: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL"],
        keywordsMissing: ["Docker", "Kubernetes"],
        cvFixes: ["Highlight your 30% bundle reduction in the top summary."],
        improvements: ["Add deployment details next to your Node.js API bullet."],
        keepAsIs: ["Keep the Next.js App Router migration metric."],
        coverLetter:
          "I am applying for the Senior Full-Stack Engineer role at NordicTech. Over the past five years, I have built production applications with TypeScript, React, Next.js App Router, Node.js, and PostgreSQL.",
      },
    });

    const result = await analyzeMatch({
      cvText: CV_FROM_PDF,
      jobText: PASTED_JOB_OFFER,
      jobTitle: "Senior Full-Stack Engineer",
      company: "NordicTech",
    });

    expect(generateTextMock).toHaveBeenCalledTimes(1);
    const callArg = generateTextMock.mock.calls[0]?.[0] as { prompt: string };
    expect(callArg.prompt).toContain("Peter Novak");
    expect(callArg.prompt).toContain("NordicTech");

    expect(() => matchSchema.parse(result)).not.toThrow();
    expect(result.score).toBe(81);
    expect(result.verdict).toBe("fit");
    expect(result.keywordsPresent).toContain("Next.js");
    expect(result.keywordsMissing).toContain("Kubernetes");
  });

  it("asks the user to retry when the model times out", async () => {
    const timeout = new Error("The operation was aborted due to timeout");
    timeout.name = "TimeoutError";
    generateTextMock.mockRejectedValue(timeout);

    await expect(
      analyzeMatch({
        cvText: CV_FROM_PDF,
        jobText: PASTED_JOB_OFFER,
        jobTitle: "Senior Full-Stack Engineer",
        company: "NordicTech",
      }),
    ).rejects.toThrow("The comparison timed out. Retry when you are ready.");
  });

  it("falls back to localMatch when AI generation fails", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    generateTextMock.mockRejectedValue(new Error("AI provider unavailable"));

    const result = await analyzeMatch({
      cvText: CV_FROM_PDF,
      jobText: PASTED_JOB_OFFER,
      jobTitle: "Senior Full-Stack Engineer",
      company: "NordicTech",
    });

    expect(() => matchSchema.parse(result)).not.toThrow();
    expect(result.roleTitle).toBe("Senior Full-Stack Engineer");
    expect(result.company).toBe("NordicTech");
    expect(result.keywordsPresent.length).toBeGreaterThan(0);
    errorSpy.mockRestore();
  });
});

