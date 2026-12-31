import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildImprovementBrief } from "@/lib/eve/improvement-brief";
import type { MatchResult } from "@/lib/match/score";

const result: MatchResult = {
  score: 58,
  verdict: "partial",
  roleTitle: "Frontend Engineer",
  company: "Northwind",
  headline: "Partial fit on React, missing design-system work.",
  summary: "The resume covers React and TypeScript, not the design system.",
  strengths: ["React delivery"],
  gaps: [
    {
      skill: "Design system",
      why: "The opening asks for shared component work.",
      howToClose: "Add a bullet only if the resume can name a real design-system project.",
    },
  ],
  keywordsPresent: ["React", "TypeScript"],
  keywordsMissing: ["Design system", "GraphQL"],
  cvFixes: ["Name the shared component library next to the React work."],
  improvements: ["Show one design-system result."],
  keepAsIs: ["Keep the React and TypeScript bullets at the top."],
  coverLetter: "I am applying for the Frontend Engineer role.",
};

describe("improvement brief", () => {
  it("ranks gaps and missing keywords that are still absent from the resume", () => {
    const brief = buildImprovementBrief({
      resumeText:
        "Frontend engineer. Built React and TypeScript products. Email: ada@example.com. University degree. Increased checkout conversion by 12%.",
      result,
      score: 58,
      verdict: "partial",
      roleTitle: "Frontend Engineer",
      company: "Northwind",
    });

    assert.equal(brief.verdictLabel, "Partial fit");
    assert.equal(brief.mustImprove[0]?.title, "Design system");
    assert.equal(
      brief.mustImprove.some((item) => item.title === "GraphQL"),
      true,
    );
    assert.equal(brief.missingKeywordsStillOffResume.includes("GraphQL"), true);
    assert.equal(brief.keep[0], "Keep the React and TypeScript bullets at the top.");
    assert.equal(brief.shouldImprove.some((item) => item.action.includes("shared component")), true);
  });

  it("does not keep a missing keyword that the resume already names", () => {
    const brief = buildImprovementBrief({
      resumeText: "Built a GraphQL API and a React design system for the storefront.",
      result,
      score: 58,
      verdict: "partial",
    });

    assert.equal(brief.missingKeywordsStillOffResume.includes("GraphQL"), false);
    assert.equal(brief.missingKeywordsStillOffResume.includes("Design system"), false);
  });
});
