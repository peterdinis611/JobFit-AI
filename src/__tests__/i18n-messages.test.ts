import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getDictionary } from "@/lib/i18n/dictionary";
import { localizeMessage, resumeErrorCopy } from "@/lib/i18n/messages";
import { RESUME_ERRORS } from "@/lib/resume/errors";

describe("localized messages", () => {
  it("translates known workspace notices", () => {
    const sk = getDictionary("sk");
    assert.equal(localizeMessage(sk, "Sign in to continue."), sk.common.signInContinue);
    assert.equal(localizeMessage(sk, "Email or password does not match."), sk.extra.badCredentials);
    assert.equal(
      localizeMessage(sk, "The comparison queue is full. Retry in a few seconds."),
      sk.common.matchBusy,
    );
    assert.equal(localizeMessage(sk, "Save a resume first."), sk.extra.saveResumeFirst);
    assert.equal(
      localizeMessage(sk, "This reset link expired after 15 minutes. Request another."),
      sk.extra.resetExpired,
    );
    assert.equal(
      localizeMessage(sk, "Too many requests. Wait 9 seconds, then retry."),
      "Príliš veľa požiadaviek. Počkajte 9 sekúnd a skúste to znova.",
    );
  });

  it("leaves unknown text unchanged and maps resume errors", () => {
    const en = getDictionary("en");
    assert.equal(localizeMessage(en, "A brand new notice."), "A brand new notice.");
    assert.equal(resumeErrorCopy(en).notPdf, en.extra.errNotPdf);
    assert.equal(localizeMessage(getDictionary("cs"), RESUME_ERRORS.shortText), getDictionary("cs").extra.errShort);
  });
});
