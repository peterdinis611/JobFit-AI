import { describe, expect, it } from "vitest";
import {
  emptyJobSearchProfile,
  isJobsStepComplete,
  isOnboardingComplete,
  isPersonStepComplete,
  jobSearchBrief,
  nextOnboardingStep,
  parseJobSearchProfile,
} from "@/lib/onboarding/profile";

describe("job search profile", () => {
  it("parses and trims stored onboarding data", () => {
    const profile = parseJobSearchProfile({
      careerStage: "junior",
      situation: "unemployed",
      location: "  Bratislava  ",
      languages: ["sk", "sk", "en"],
      targetRoles: ["Frontend engineer", ""],
      seniority: "junior",
      workModes: ["remote", "spaceship"],
      completedAt: "2027-01-02T12:00:00.000Z",
    });

    expect(profile.location).toBe("Bratislava");
    expect(profile.languages).toEqual(["sk", "en"]);
    expect(profile.workModes).toEqual(["remote"]);
    expect(isPersonStepComplete(profile)).toBe(true);
    expect(isJobsStepComplete(profile)).toBe(true);
    expect(isOnboardingComplete(profile)).toBe(true);
    expect(jobSearchBrief(profile)).toContain("Frontend engineer");
  });

  it("walks incomplete profiles through the steps", () => {
    const empty = emptyJobSearchProfile();
    expect(nextOnboardingStep(empty, false)).toBe("person");

    const person = parseJobSearchProfile({ careerStage: "mid", situation: "employed" });
    expect(nextOnboardingStep(person, false)).toBe("jobs");

    const jobs = parseJobSearchProfile({
      ...person,
      targetRoles: ["Product manager"],
      seniority: "mid",
      workModes: ["hybrid"],
    });
    expect(nextOnboardingStep(jobs, false)).toBe("resume");
    expect(nextOnboardingStep(jobs, true)).toBe("opening");
  });
});
