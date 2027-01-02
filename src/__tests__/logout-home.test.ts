import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import { signedOutLandingCtas } from "@/lib/post-auth";

const root = resolve(import.meta.dirname, "../..");

function read(path: string) {
  return readFileSync(resolve(root, path), "utf8");
}

describe("logout homepage", () => {
  it("keeps a signed-out landing fallback", () => {
    assert.equal(signedOutLandingCtas.accountHref, "/sign-in");
    assert.equal(signedOutLandingCtas.startHref, "/sign-up");
  });

  it("sends sign-out to the homepage and replaces history", () => {
    const action = read("src/server/actions/auth.ts");
    const button = read("src/components/auth/sign-out-button.tsx");
    const errorPage = read("src/app/(marketing)/error.tsx");
    assert.match(action, /redirect\("\/", RedirectType\.replace\)/);
    assert.match(button, /window\.location\.replace\("\/"\)/);
    assert.match(errorPage, /homeHref="\/"/);
  });

  it("keeps onboarding off the returning sign-in path", () => {
    const action = read("src/server/actions/auth.ts");
    const signedIn = read("src/components/auth/signed-in-redirect.tsx");
    assert.match(action, /signInReturnPath\(parsedInput\.next\)/);
    assert.equal(action.includes('"/onboarding"'), false);
    assert.match(signedIn, /signInReturnPath/);
    assert.equal(signedIn.includes("postAuthPath"), false);
  });
});
