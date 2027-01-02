import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contentSecurityPolicy, securityHeaders } from "@/lib/security-headers";

describe("security headers", () => {
  it("sets a same-origin CSP without framing or unsafe-inline", () => {
    const previous = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    try {
      const csp = contentSecurityPolicy();
      assert.match(csp, /default-src 'self'/);
      assert.match(csp, /frame-ancestors 'none'/);
      assert.match(csp, /object-src 'none'/);
      assert.match(csp, /form-action 'self'/);
      assert.equal(csp.includes("'unsafe-inline'"), false);
      assert.match(csp, /connect-src 'self' blob:/);
    } finally {
      process.env.NODE_ENV = previous;
    }
  });

  it("uses a nonce for scripts when one is provided", () => {
    const previous = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    try {
      const csp = contentSecurityPolicy("abc123");
      assert.match(csp, /script-src 'self' 'nonce-abc123' 'strict-dynamic'/);
      assert.equal(csp.includes("'unsafe-inline'"), false);
    } finally {
      process.env.NODE_ENV = previous;
    }
  });

  it("lets the Next.js overlay style itself during development", () => {
    const previous = process.env.NODE_ENV;
    process.env.NODE_ENV = "development";
    try {
      const csp = contentSecurityPolicy("abc123");
      assert.match(csp, /style-src 'self' 'unsafe-inline'/);
      assert.match(csp, /script-src 'self' 'nonce-abc123' 'strict-dynamic'/);
    } finally {
      process.env.NODE_ENV = previous;
    }
  });

  it("allows inline styles only when the email preview asks for them", () => {
    const csp = contentSecurityPolicy("abc123", { inlineStyles: true });
    assert.match(csp, /style-src 'self' 'unsafe-inline'/);
    assert.match(csp, /script-src 'self' 'nonce-abc123' 'strict-dynamic'/);
  });

  it("keeps production styles on a nonce", () => {
    const previous = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    try {
      const csp = contentSecurityPolicy("abc123");
      assert.match(csp, /style-src 'self' 'nonce-abc123'/);
      assert.equal(csp.includes("'unsafe-inline'"), false);
    } finally {
      process.env.NODE_ENV = previous;
    }
  });

  it("includes the browser hardening headers", () => {
    const keys = securityHeaders().map((header) => header.key);
    assert.equal(keys.includes("Content-Security-Policy"), true);
    assert.equal(keys.includes("X-Content-Type-Options"), true);
    assert.equal(keys.includes("X-Frame-Options"), true);
    assert.equal(keys.includes("Referrer-Policy"), true);
  });
});
