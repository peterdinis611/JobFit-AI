import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { statusForPath } from "@/lib/http-status";

describe("statusForPath", () => {
  it("returns the catalog HTTP status for status pages", () => {
    assert.equal(statusForPath("/401"), 401);
    assert.equal(statusForPath("/404"), 404);
    assert.equal(statusForPath("/429"), 429);
    assert.equal(statusForPath("/500"), 500);
    assert.equal(statusForPath("/502"), 502);
    assert.equal(statusForPath("/503"), 503);
  });

  it("leaves ordinary pages unset", () => {
    assert.equal(statusForPath("/dashboard"), undefined);
    assert.equal(statusForPath("/api"), undefined);
  });
});
