import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isPasswordResetExpired,
  isRecoveryNext,
  PASSWORD_RESET_TTL_MS,
} from "@/lib/password-reset";

describe("password reset expiry", () => {
  it("keeps a recovery link valid inside 15 minutes", () => {
    const now = Date.parse("2027-01-02T12:00:00.000Z");
    const sent = new Date(now - PASSWORD_RESET_TTL_MS + 1_000).toISOString();
    assert.equal(isPasswordResetExpired(sent, now), false);
  });

  it("expires a recovery link at 15 minutes", () => {
    const now = Date.parse("2027-01-02T12:00:00.000Z");
    const sent = new Date(now - PASSWORD_RESET_TTL_MS).toISOString();
    assert.equal(isPasswordResetExpired(sent, now), true);
  });

  it("does not expire a session that never requested a reset", () => {
    assert.equal(isPasswordResetExpired(undefined), false);
    assert.equal(isPasswordResetExpired(null), false);
  });

  it("treats an unreadable recovery timestamp as expired", () => {
    assert.equal(isPasswordResetExpired("not-a-date"), true);
  });
});

describe("recovery next path", () => {
  it("recognizes the reset password landing path", () => {
    assert.equal(isRecoveryNext("/reset-password"), true);
    assert.equal(isRecoveryNext("/reset-password?from=mail"), true);
    assert.equal(isRecoveryNext("/dashboard"), false);
    assert.equal(isRecoveryNext(null), false);
  });
});
