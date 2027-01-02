import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  coverLengthRange,
  coverLetterPrompt,
  detectOfferLanguage,
  localCoverLetter,
  resolveCoverLanguage,
} from "@/lib/cover-letter";

describe("cover letter language", () => {
  it("detects Slovak and Czech openings and keeps English as the fallback", () => {
    assert.equal(
      detectOfferLanguage("Hľadáme frontend vývojára. Požiadavky: React. Ponúkame úväzok a nástup."),
      "sk",
    );
    assert.equal(
      detectOfferLanguage("Hledáme frontend vývojáře. Požadavky: React. Nabízíme úvazek a nástup."),
      "cs",
    );
    assert.equal(detectOfferLanguage("We are hiring a React engineer for a remote team."), "en");
  });

  it("honors an explicit cover language over the opening text", () => {
    assert.equal(resolveCoverLanguage("cs", "We are hiring a React engineer."), "cs");
    assert.equal(resolveCoverLanguage("auto", "Hľadáme frontend. Ponúkame úväzok a nástup."), "sk");
  });
});

describe("cover letter copy", () => {
  it("asks the model for the chosen language, length, and tone", () => {
    const prompt = coverLetterPrompt(
      { language: "sk", length: "short", tone: "formal" },
      "We are hiring.",
    );
    assert.match(prompt, /Slovak/);
    assert.match(prompt, /70 to 110 words/);
    assert.match(prompt, /formal and reserved/);
    assert.match(prompt, /Do not invent experience/);
  });

  it("keeps short, standard, and long word ranges apart", () => {
    assert.deepEqual(coverLengthRange("short"), { min: 70, max: 110 });
    assert.deepEqual(coverLengthRange("standard"), { min: 120, max: 180 });
    assert.deepEqual(coverLengthRange("long"), { min: 180, max: 260 });
  });

  it("writes a local Slovak letter without inventing extra skills", () => {
    const letter = localCoverLetter({
      roleTitle: "Frontend engineer",
      company: "Acme",
      present: ["React", "TypeScript"],
      missing: ["GraphQL"],
      options: { language: "sk", length: "short", tone: "direct" },
    });
    assert.match(letter, /Dobrý deň/);
    assert.match(letter, /Frontend engineer/);
    assert.match(letter, /React, TypeScript/);
    assert.match(letter, /GraphQL/);
    assert.equal(letter.includes("Ďakujem za čas"), false);
  });
});
