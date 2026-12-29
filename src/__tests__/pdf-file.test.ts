import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assertSafeUserId, looksLikePdf } from "@/lib/pdf-file";

describe("pdf file checks", () => {
  it("accepts a PDF header", () => {
    assert.equal(looksLikePdf(new TextEncoder().encode("%PDF-1.7 rest")), true);
    assert.equal(looksLikePdf(new TextEncoder().encode("not a pdf")), false);
  });

  it("rejects path-like user ids", () => {
    assert.doesNotThrow(() => assertSafeUserId("user_123"));
    assert.throws(() => assertSafeUserId("../secret"));
  });
});
