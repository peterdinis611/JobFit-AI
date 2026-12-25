import { describe, expect, it } from "vitest";
import { localMatch } from "@/lib/match/local";
import { matchSchema } from "@/lib/match/score";

const SAMPLE_CV = `
Peter Novak — Senior Frontend Engineer
Experience:
- Built production web applications with React, TypeScript, Next.js, and Tailwind CSS.
- Designed accessible UI components and maintained a shared design system in Figma.
- Wrote end-to-end tests with Playwright and managed Postgres + SQL queries.
`;

describe("localMatch", () => {
  it("scores a strong CV-to-job overlap as fit", () => {
    const jobText = `
      We are hiring a Senior Frontend Engineer to build React and TypeScript interfaces
      in Next.js with Tailwind CSS, Figma design system collaboration, accessibility,
      and Playwright end-to-end testing.
    `;

    const result = localMatch({
      cvText: SAMPLE_CV,
      jobText,
      jobTitle: "Senior Frontend Engineer",
      company: "Acme Labs",
    });

    expect(() => matchSchema.parse(result)).not.toThrow();
    expect(result.verdict).toBe("fit");
    expect(result.score).toBeGreaterThanOrEqual(75);
    expect(result.keywordsPresent).toContain("react");
    expect(result.keywordsPresent).toContain("typescript");
    expect(result.roleTitle).toBe("Senior Frontend Engineer");
    expect(result.company).toBe("Acme Labs");
  });

  it("identifies missing skills and scores low overlap as miss", () => {
    const jobText = `
      Looking for a Rust and Kubernetes Infrastructure Engineer with Terraform,
      Go microservices, Kafka streaming, and Prometheus observability experience.
    `;

    const result = localMatch({
      cvText: SAMPLE_CV,
      jobText,
      jobTitle: "Infrastructure Engineer",
    });

    expect(() => matchSchema.parse(result)).not.toThrow();
    expect(result.verdict).toBe("miss");
    expect(result.score).toBeLessThan(50);
    expect(result.gaps.length).toBeGreaterThan(0);
    expect(result.keywordsMissing.length).toBeGreaterThan(0);
  });
});

