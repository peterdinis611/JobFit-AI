import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { clientIp } from "@/lib/request-ip";

const originalVercel = process.env.VERCEL;
const originalTrust = process.env.TRUST_PROXY;

afterEach(() => {
  if (originalVercel === undefined) delete process.env.VERCEL;
  else process.env.VERCEL = originalVercel;
  if (originalTrust === undefined) delete process.env.TRUST_PROXY;
  else process.env.TRUST_PROXY = originalTrust;
});

describe("clientIp", () => {
  it("ignores client-supplied forwarding headers unless a trusted proxy is configured", () => {
    delete process.env.VERCEL;
    delete process.env.TRUST_PROXY;
    const headers = new Headers({
      "x-forwarded-for": "203.0.113.10, 10.0.0.1",
      "x-real-ip": "203.0.113.11",
    });
    assert.equal(clientIp(headers), "unknown");
  });

  it("uses the trusted forwarded address when the host proxy is trusted", () => {
    delete process.env.VERCEL;
    process.env.TRUST_PROXY = "1";
    const headers = new Headers({
      "x-forwarded-for": "203.0.113.10, 10.0.0.1",
    });
    assert.equal(clientIp(headers), "203.0.113.10");
  });

  it("prefers the Vercel forwarded address on Vercel", () => {
    process.env.VERCEL = "1";
    delete process.env.TRUST_PROXY;
    const headers = new Headers({
      "x-vercel-forwarded-for": "198.51.100.20",
      "x-forwarded-for": "203.0.113.10",
    });
    assert.equal(clientIp(headers), "198.51.100.20");
  });

  it("falls back when no address is present", () => {
    process.env.TRUST_PROXY = "1";
    assert.equal(clientIp(new Headers()), "unknown");
  });
});
