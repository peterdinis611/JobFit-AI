import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseEmailOtpType } from "@/lib/otp";

describe("parseEmailOtpType", () => {
  it("accepts the email confirmation types this app issues", () => {
    assert.equal(parseEmailOtpType("signup"), "signup");
    assert.equal(parseEmailOtpType("recovery"), "recovery");
    assert.equal(parseEmailOtpType("email"), "email");
  });

  it("rejects unknown or missing types", () => {
    assert.equal(parseEmailOtpType(null), null);
    assert.equal(parseEmailOtpType("admin"), null);
    assert.equal(parseEmailOtpType("sms"), null);
  });
});
