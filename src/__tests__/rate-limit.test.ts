import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  RATE_LIMITS,
  consumeRateLimit,
  limitIncomingRequest,
  resetRateLimitStore,
} from "@/lib/rate-limit";

describe("consumeRateLimit", () => {
  it("allows requests until the limit, then returns retryAfter", () => {
    resetRateLimitStore();
    assert.equal(consumeRateLimit("user-1", 2, 60_000, 1_000).ok, true);
    assert.equal(consumeRateLimit("user-1", 2, 60_000, 1_100).ok, true);
    const blocked = consumeRateLimit("user-1", 2, 60_000, 1_200);
    assert.equal(blocked.ok, false);
    assert.equal(blocked.retryAfter > 0, true);
  });

  it("limits bursts of requests and leaves the 429 page open", async () => {
    resetRateLimitStore();
    for (let index = 0; index < RATE_LIMITS.burst.limit; index += 1) {
      assert.equal(
        (await limitIncomingRequest({ ip: "203.0.113.8", path: "/dashboard", method: "GET" })).ok,
        true,
      );
    }
    assert.equal(
      (await limitIncomingRequest({ ip: "203.0.113.8", path: "/dashboard", method: "GET" })).ok,
      false,
    );
    assert.equal(
      (await limitIncomingRequest({ ip: "203.0.113.8", path: "/429", method: "GET" })).ok,
      true,
    );
  });

  it("does not spend the burst budget on router prefetches", async () => {
    resetRateLimitStore();
    for (let index = 0; index < RATE_LIMITS.burst.limit + 5; index += 1) {
      assert.equal(
        (
          await limitIncomingRequest({
            ip: "203.0.113.9",
            path: "/dashboard",
            method: "GET",
            prefetch: true,
          })
        ).ok,
        true,
      );
    }
    assert.equal(
      (await limitIncomingRequest({ ip: "203.0.113.9", path: "/dashboard", method: "GET" })).ok,
      true,
    );
  });
});
