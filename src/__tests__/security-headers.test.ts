import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contentSecurityPolicy, securityHeaders } from "@/lib/security-headers";

describe("security headers", () => {
  it("sets a same-origin CSP without framing or unsafe-inline", () => {
    const csp = contentSecurityPolicy();
    assert.match(csp, /default-src 'self'/);
    assert.match(csp, /frame-ancestors 'none'/);
    assert.match(csp, /object-src 'none'/);
    assert.match(csp, /form-action 'self'/);
    assert.equal(csp.includes("'unsafe-inline'"), false);
    assert.match(csp, /connect-src 'self' blob:/);
  });

  it("uses a nonce for scripts when one is provided", () => {
    const csp = contentSecurityPolicy("abc123");
    assert.match(csp, /script-src 'self' 'nonce-abc123' 'strict-dynamic'/);
    assert.equal(csp.includes("'unsafe-inline'"), false);
  });

  it("allows inline styles only when the email preview asks for them", () => {
    const csp = contentSecurityPolicy("abc123", { inlineStyles: true });
    assert.match(csp, /style-src 'self' 'unsafe-inline'/);
    assert.match(csp, /script-src 'self' 'nonce-abc123' 'strict-dynamic'/);
  });

  it("includes the browser hardening headers", () => {
    const keys = securityHeaders().map((header) => header.key);
    assert.equal(keys.includes("Content-Security-Policy"), true);
    assert.equal(keys.includes("X-Content-Type-Options"), true);
    assert.equal(keys.includes("X-Frame-Options"), true);
    assert.equal(keys.includes("Referrer-Policy"), true);
  });
});
