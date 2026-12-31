import { inspectResume } from "@/lib/resume/inspect";
import { verdictLabel, type MatchResult, type Verdict } from "@/lib/match/score";

export type ImprovementItem = {
  priority: "must" | "should" | "keep";
  title: string;
  why: string;
  action: string;
};

export type ImprovementBrief = {
  score: number;
  verdict: Verdict;
  verdictLabel: string;
  roleTitle: string;
  company: string;
  mustImprove: ImprovementItem[];
  shouldImprove: ImprovementItem[];
  keep: string[];
  resumeChecks: Array<{ label: string; ok: boolean }>;
  missingKeywordsStillOffResume: string[];
};

function includesTerm(text: string, term: string) {
  return text.toLowerCase().includes(term.toLowerCase());
}

export function buildImprovementBrief(input: {
  resumeText: string;
  result: MatchResult;
  score: number;
  verdict: Verdict;
  roleTitle?: string;
  company?: string;
}): ImprovementBrief {
  const resumeText = input.resumeText.trim();
  const insight = inspectResume(resumeText);
  const missingKeywordsStillOffResume = input.result.keywordsMissing.filter(
    (keyword) => !includesTerm(resumeText, keyword),
  );

  const mustImprove: ImprovementItem[] = input.result.gaps.map((gap) => ({
    priority: "must",
    title: gap.skill,
    why: gap.why,
    action: gap.howToClose,
  }));

  for (const keyword of missingKeywordsStillOffResume) {
    if (mustImprove.some((item) => item.title.toLowerCase() === keyword.toLowerCase())) {
      continue;
    }
    mustImprove.push({
      priority: "must",
      title: keyword,
      why: "The opening asks for this and the saved resume still does not name it.",
      action: `Add ${keyword} only if the resume can prove it with real work. Otherwise leave it off and say so.`,
    });
  }

  const checkNotes: Record<string, string> = {
    length: "This resume is short. Roles, dates, and tools make the comparison sharper.",
    contact: "Add an email or phone so the file reads as a complete resume.",
    experience: "Name the roles and what you did in each one.",
    education: "Education is not visible yet. A school or degree line helps some openings.",
    skills: "Name the tools you actually used.",
    results: "Add one result with a number, so the resume proves the work.",
  };

  const shouldImprove: ImprovementItem[] = [
    ...input.result.cvFixes.map((fix) => ({
      priority: "should" as const,
      title: "Resume edit",
      why: "This saved comparison already named a concrete resume change.",
      action: fix,
    })),
    ...input.result.improvements.map((item) => ({
      priority: "should" as const,
      title: "Raise this fit",
      why: "The saved comparison listed this as a way to improve the resume for this opening.",
      action: item,
    })),
    ...insight.checks
      .filter((check) => !check.ok)
      .map((check) => ({
        priority: "should" as const,
        title: check.label,
        why: "The resume check failed, so the comparison has less to work with.",
        action: checkNotes[check.id] ?? insight.notes[0] ?? `Fix this resume check: ${check.label}.`,
      })),
  ];

  return {
    score: input.score,
    verdict: input.verdict,
    verdictLabel: verdictLabel(input.verdict),
    roleTitle: input.roleTitle || input.result.roleTitle || "Job opening",
    company: input.company || input.result.company || "",
    mustImprove,
    shouldImprove,
    keep: input.result.keepAsIs.length ? input.result.keepAsIs : input.result.strengths,
    resumeChecks: insight.checks.map((check) => ({ label: check.label, ok: check.ok })),
    missingKeywordsStillOffResume,
  };
}
