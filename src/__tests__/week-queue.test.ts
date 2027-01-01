import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { detectOfferLanguage, resolveCoverLanguage } from "@/lib/cover-letter";
import { weekQueue, type PipelineItem } from "@/lib/week-queue";
import { pastedResumeText } from "@/lib/resume/pasted-text";

const base: PipelineItem = {
  id: "11111111-1111-4111-8111-111111111111",
  jobTitle: "Frontend",
  company: "Acme",
  jobUrl: "",
  score: 70,
  status: "saved",
  createdAt: "2026-12-20T12:00:00.000Z",
  appliedAt: null,
  followUpAt: null,
  interviewAt: null,
  deadlineAt: null,
};

describe("weekQueue", () => {
  it("lists saved openings, follow-ups, interviews, and deadlines for this week", () => {
    const now = new Date("2027-01-01T12:00:00.000Z");
    const items = weekQueue(
      [
        base,
        {
          ...base,
          id: "22222222-2222-4222-8222-222222222222",
          status: "applied",
          appliedAt: "2026-12-24T12:00:00.000Z",
          followUpAt: "2026-12-31T12:00:00.000Z",
        },
        {
          ...base,
          id: "33333333-3333-4333-8333-333333333333",
          status: "interview",
          interviewAt: "2027-01-03T12:00:00.000Z",
        },
        {
          ...base,
          id: "44444444-4444-4444-8444-444444444444",
          status: "rejected",
          deadlineAt: "2027-01-02T12:00:00.000Z",
        },
      ],
      now,
    );

    assert.equal(items.some((item) => item.reason === "send"), true);
    assert.equal(items.some((item) => item.label.includes("Follow-up")), true);
    assert.equal(items.some((item) => item.reason === "interview"), true);
    assert.equal(items.some((item) => item.status === "rejected"), false);
  });
});

describe("cover letter language", () => {
  it("detects Slovak and Czech openings", () => {
    assert.equal(
      detectOfferLanguage("Hľadáme frontend vývojára. Požiadavky: React. Ponúkame úväzok a nástup."),
      "sk",
    );
    assert.equal(
      detectOfferLanguage("Hledáme frontend vývojáře. Požadavky: React. Nabízíme úvazek a nástup."),
      "cs",
    );
    assert.equal(resolveCoverLanguage("auto", "We are hiring a React engineer."), "en");
    assert.equal(resolveCoverLanguage("sk", "We are hiring a React engineer."), "sk");
  });
});

describe("pasted resume text", () => {
  it("accepts a long enough paste and rejects a short one", () => {
    const saved = pastedResumeText(
      "Peter Novak, frontend engineer with React, TypeScript, and Next.js experience across product teams.",
    );
    assert.equal(saved.filename, "pasted-resume.txt");
    assert.match(saved.text, /React/);
    assert.throws(() => pastedResumeText("too short"));
  });
});
