import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { requestRetryPath, safeRetryPath, statusForPath, tooManyRequestsPath } from "@/lib/http-status";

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

  it("keeps a safe return path on the 429 page", () => {
    assert.equal(safeRetryPath("/analyses"), "/analyses");
    assert.equal(tooManyRequestsPath("/resume"), "/429?next=%2Fresume");
    assert.equal(tooManyRequestsPath("/resume", 12), "/429?next=%2Fresume&wait=12");
    assert.equal(tooManyRequestsPath(undefined, 8), "/429?wait=8");
    assert.equal(safeRetryPath("https://evil.example"), "/");
    assert.equal(safeRetryPath("/429"), "/");
    assert.equal(
      requestRetryPath(new URL("http://localhost:3000/dashboard?_rsc=abc")),
      "/dashboard",
    );
  });
});
