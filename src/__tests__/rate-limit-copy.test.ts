import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  clampRetryAfter,
  isRateLimitMessage,
  parseRateLimitWait,
  rateLimitMessage,
  retryAfterFromResponse,
} from "@/lib/rate-limit-copy";

describe("rate limit copy", () => {
  it("writes a wait that the form can read back", () => {
    assert.equal(rateLimitMessage(12), "Too many requests. Wait 12 seconds, then retry.");
    assert.equal(rateLimitMessage(1), "Too many requests. Wait 1 second, then retry.");
    assert.equal(parseRateLimitWait(rateLimitMessage(12)), 12);
    assert.equal(parseRateLimitWait("Too many requests. Wait a moment, then retry."), 60);
    assert.equal(isRateLimitMessage("Sign in to continue."), false);
  });

  it("clamps retry-after values from headers and query strings", () => {
    assert.equal(clampRetryAfter("12"), 12);
    assert.equal(clampRetryAfter("0"), 0);
    assert.equal(clampRetryAfter("9999"), 900);
    const response = new Response("Too many requests. Wait 8 seconds, then retry.", {
      status: 429,
      headers: { "Retry-After": "8" },
    });
    assert.equal(retryAfterFromResponse(response), 8);
  });
});
