import { describe, expect, it } from "vitest";
import {
  appNavRoutes,
  appNavTitle,
  appRouteFor,
  isAppNavHref,
  isWorkspacePendingHref,
} from "@/lib/app-routes";
import { formatWhen } from "@/lib/format-date";
import {
  matchSchema,
  normalizeVerdict,
  scoreVerdict,
  verdictLabel,
} from "@/lib/match/score";
import { statusForPath } from "@/lib/http-status";

describe("app contract checks", () => {
  it("resolves all primary workspace routes and breadcrumbs", () => {
    for (const route of appNavRoutes) {
      expect(isAppNavHref(route.href)).toBe(true);
      expect(appRouteFor(route.href)?.title).toBe(route.title);
      expect(appNavTitle(route.href)).toBe(route.nav);
    }

    expect(isAppNavHref("/unknown-route")).toBe(false);
    expect(appRouteFor("/unknown-route")).toBeNull();
    expect(appNavTitle("/pipeline")).toBe("Pipeline");
    expect(appNavTitle("/analyses/123")).toBe("Analyses");
    expect(isWorkspacePendingHref("/analyses/a7e9781a-72da-4e0b-9e79-dc96fcd4c42f")).toBe(true);
    expect(isWorkspacePendingHref("/analyses/compare")).toBe(true);
    expect(isWorkspacePendingHref("/sign-in")).toBe(false);
  });

  it("maps HTTP status pages accurately", () => {
    expect(statusForPath("/401")).toBe(401);
    expect(statusForPath("/404")).toBe(404);
    expect(statusForPath("/429")).toBe(429);
    expect(statusForPath("/500")).toBe(500);
    expect(statusForPath("/dashboard")).toBeUndefined();
  });

  it("evaluates score verdicts and legacy verdict labels", () => {
    expect(scoreVerdict(85)).toBe("fit");
    expect(scoreVerdict(75)).toBe("fit");
    expect(scoreVerdict(62)).toBe("partial");
    expect(scoreVerdict(50)).toBe("partial");
    expect(scoreVerdict(30)).toBe("miss");

    expect(verdictLabel("fit")).toBe("Fits");
    expect(verdictLabel("partial")).toBe("Partial fit");
    expect(verdictLabel("miss")).toBe("Does not fit");

    expect(normalizeVerdict("sedi")).toBe("fit");
    expect(normalizeVerdict("ciastocne")).toBe("partial");
    expect(normalizeVerdict("nesedi")).toBe("miss");
  });

  it("validates match schema and deterministic UTC date formatting", () => {
    expect(formatWhen("2026-12-23T18:55:00.000Z")).toBe("23 Dec 2026, 18:55");
    expect(() =>
      matchSchema.parse({
        score: 82,
        verdict: "fit",
        roleTitle: "Senior Frontend Engineer",
        company: "TechCorp",
        headline: "Strong overlap on React and TypeScript.",
        summary: "Your resume covers the core stack.",
        strengths: ["React and TypeScript production experience"],
        gaps: [],
        keywordsPresent: ["React", "TypeScript"],
        keywordsMissing: ["GraphQL"],
        cvFixes: ["Highlight Next.js App Router performance work."],
        improvements: ["Quantify Lighthouse or bundle improvements."],
        keepAsIs: ["Keep the Core Web Vitals bullet at the top."],
        coverLetter: "I am excited to apply for the Senior Frontend Engineer role.",
      }),
    ).not.toThrow();
  });
});
