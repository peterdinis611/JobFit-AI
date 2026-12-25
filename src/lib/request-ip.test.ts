import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { clientIp } from "./request-ip";

describe("clientIp", () => {
  it("uses the first forwarded address", () => {
    const headers = new Headers({
      "x-forwarded-for": "203.0.113.10, 10.0.0.1",
    });
    assert.equal(clientIp(headers), "203.0.113.10");
  });

  it("falls back when no address is present", () => {
    assert.equal(clientIp(new Headers()), "unknown");
  });
});
