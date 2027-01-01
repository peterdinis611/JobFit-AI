import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isLocale } from "../lib/i18n/config";
import { getDictionary } from "../lib/i18n/dictionary";
import { negotiateLocale } from "../lib/i18n/negotiate";

describe("i18n locale negotiation", () => {
  it("prefers Slovak and Czech from Accept-Language", () => {
    assert.equal(negotiateLocale("sk-SK,sk;q=0.9,en;q=0.8"), "sk");
    assert.equal(negotiateLocale("cs-CZ,cs;q=0.9"), "cs");
    assert.equal(negotiateLocale("en-US,en;q=0.8"), "en");
    assert.equal(negotiateLocale(null), "en");
  });

  it("keeps English labels for unknown locales", () => {
    assert.equal(isLocale("de"), false);
    assert.equal(getDictionary("sk").common.signIn, "Prihlásiť sa");
    assert.equal(getDictionary("cs").common.signIn, "Přihlásit se");
    assert.equal(getDictionary("en").verdicts.fit, "Fits");
  });
});
