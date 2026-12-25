import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { consumeRateLimit, resetRateLimitStore } from "./rate-limit";

describe("consumeRateLimit", () => {
  it("allows requests until the limit, then returns retryAfter", () => {
    resetRateLimitStore();
    assert.equal(consumeRateLimit("user-1", 2, 60_000, 1_000).ok, true);
    assert.equal(consumeRateLimit("user-1", 2, 60_000, 1_100).ok, true);
    const blocked = consumeRateLimit("user-1", 2, 60_000, 1_200);
    assert.equal(blocked.ok, false);
    assert.equal(blocked.retryAfter > 0, true);
  });
});
