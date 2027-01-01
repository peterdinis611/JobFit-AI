import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isExpectedActionError, RESUME_ERRORS } from "@/lib/resume/errors";

describe("resume upload errors", () => {
  it("treats a missing PDF as an expected save error", () => {
    assert.equal(isExpectedActionError(RESUME_ERRORS.missing), true);
    assert.equal(isExpectedActionError(RESUME_ERRORS.shortText), true);
    assert.equal(isExpectedActionError("Too many requests. Wait 12 seconds, then retry."), true);
    assert.equal(isExpectedActionError("database exploded"), false);
  });
});
