import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { llmsFullTxt, llmsTxt } from "@/lib/llms-text";

describe("llms text", () => {
  it("lists the same public pages the sitemap indexes", () => {
    const text = llmsTxt();
    assert.match(text, /\/sign-up\)/);
    assert.match(text, /\/privacy\)/);
    assert.match(text, /\/terms\)/);
    assert.match(text, /\/contact\)/);
    assert.match(text, /\/sign-in\)/);
    assert.equal(text.includes("/dashboard"), false);
    assert.equal(text.includes("/api/match"), false);
  });

  it("adds the workspace notes only in the full file", () => {
    const full = llmsFullTxt();
    assert.match(full, /How the workspace works/);
    assert.ok(full.length > llmsTxt().length);
  });
});
