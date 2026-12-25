import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contentSecurityPolicy, securityHeaders } from "./security-headers";

describe("security headers", () => {
  it("sets a same-origin CSP without framing", () => {
    const csp = contentSecurityPolicy();
    assert.match(csp, /default-src 'self'/);
    assert.match(csp, /frame-ancestors 'none'/);
    assert.match(csp, /object-src 'none'/);
    assert.match(csp, /form-action 'self'/);
  });

  it("includes the browser hardening headers", () => {
    const keys = securityHeaders().map((header) => header.key);
    assert.equal(keys.includes("Content-Security-Policy"), true);
    assert.equal(keys.includes("X-Content-Type-Options"), true);
    assert.equal(keys.includes("X-Frame-Options"), true);
    assert.equal(keys.includes("Referrer-Policy"), true);
  });
});
