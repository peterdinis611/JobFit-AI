import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { foldEmail, normalizeDisplayName, normalizeEmail } from "@/lib/normalize";

describe("normalizeEmail", () => {
  it("treats compatibility and case variants as the same address", () => {
    assert.equal(normalizeEmail("  PETER@Example.COM "), "peter@example.com");
    assert.equal(normalizeEmail("ｐｅｔｅｒ＠ｅｘａｍｐｌｅ．ｃｏｍ"), "peter@example.com");
    assert.equal(foldEmail("ＰＥＴＥＲ＠ＥＸＡＭＰＬＥ．ＣＯＭ"), "peter@example.com");
  });
});

describe("normalizeDisplayName", () => {
  it("collapses lookalike spacing and compatibility characters", () => {
    assert.equal(normalizeDisplayName("  Ｐｅｔｅｒ   Dinis  "), "Peter Dinis");
  });
});
