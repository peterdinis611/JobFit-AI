import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderEmailPreview } from "@/lib/email-preview";

describe("email preview", () => {
  it("fills the auth templates with sample values only", async () => {
    for (const file of [
      "confirm-signup.html",
      "forgot-password.html",
      "reset-password.html",
    ] as const) {
      const html = await renderEmailPreview(file);
      assert.match(html, /alex@example.com/);
      assert.match(html, /http:\/\/localhost:3000/);
      assert.equal(html.includes("{{ ."), false, file);
      assert.equal(html.includes("supabase.co"), false, file);
    }
  });

  it("points the forgot-password mail at the recovery confirm route", async () => {
    const html = await renderEmailPreview("forgot-password.html");
    assert.match(html, /\/auth\/confirm\?token_hash=preview-token-hash/);
    assert.match(html, /type=recovery/);
    assert.match(html, /next=%2Freset-password/);
  });
});
