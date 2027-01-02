import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { safeAuthNext, signInHref, unauthorizedHref } from "@/lib/auth-email";

describe("auth next path", () => {
  it("keeps an internal return path", () => {
    assert.equal(safeAuthNext("/admin"), "/admin");
    assert.equal(signInHref("/admin"), "/sign-in?next=%2Fadmin");
    assert.equal(unauthorizedHref("/admin"), "/401?next=%2Fadmin");
  });

  it("rejects open redirects and auth loops", () => {
    assert.equal(safeAuthNext("https://evil.example"), "/dashboard");
    assert.equal(safeAuthNext("//evil.example"), "/dashboard");
    assert.equal(safeAuthNext("/sign-in"), "/dashboard");
    assert.equal(safeAuthNext("/reset-password"), "/dashboard");
    assert.equal(safeAuthNext("/401?next=/admin"), "/dashboard");
    assert.equal(safeAuthNext("/\\evil.example"), "/dashboard");
    assert.equal(safeAuthNext("/\\/evil.example"), "/dashboard");
  });
});
