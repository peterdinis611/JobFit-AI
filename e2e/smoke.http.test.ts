import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { assertServerUp, readBody, smokeFetch } from "./http";

const publicPages = [
  { path: "/", text: /Import a job link or paste an opening/ },
  { path: "/sign-in", text: /Return to your resume and the next job opening/ },
  { path: "/sign-up", text: /Create the account, then save the first resume/ },
  { path: "/privacy", text: /What this workspace keeps/ },
  { path: "/terms", text: /Using jobfitAI/ },
  { path: "/contact", text: /Account and workspace requests/ },
  { path: "/forgot-password", text: /Enter the account email/ },
  { path: "/reset-password", text: /Set a new password for this account/ },
  { path: "/auth/error", text: /Open the latest confirmation email/ },
  { path: "/forgot-password?expired=1", text: /Reset link expired/ },
  { path: "/email-preview", text: /Auth email templates/ },
  { path: "/api", text: /These routes need a signed-in session/ },
] as const;

const workspacePages = [
  "/dashboard",
  "/pipeline",
  "/resume",
  "/analyses",
  "/analyses/compare",
  "/settings",
  "/onboarding",
] as const;

const statusPages = [
  { path: "/401", status: 401, text: /Sign in to continue/ },
  { path: "/404", status: 404, text: /This page is not here/ },
  { path: "/429", status: 429, text: /Too many requests/ },
  { path: "/500", status: 500, text: /Something went wrong/ },
  { path: "/502", status: 502, text: /The workspace did not get a response/ },
  { path: "/503", status: 503, text: /The workspace is temporarily unavailable/ },
] as const;

const closedApis = [
  { path: "/api/match", init: { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jobText: "Senior Frontend Engineer. Build React products with TypeScript, Next.js, and a shared design system for a remote team." }) } },
  { path: "/api/resumes/missing/pdf" },
  { path: "/api/resumes/missing/original" },
  { path: "/api/analyses/missing/pdf" },
  { path: "/api/analyses/missing/export" },
] as const;

describe("jobfitAI HTTP smoke", () => {
  before(async () => {
    await assertServerUp();
  });

  it("serves the public pages", async () => {
    for (const page of publicPages) {
      const response = await smokeFetch(page.path);
      assert.equal(response.status, 200, page.path);
      assert.match(await readBody(response), page.text, page.path);
    }
  });

  it("keeps unsigned workspace pages closed", async () => {
    for (const path of workspacePages) {
      const response = await smokeFetch(path);
      assert.equal(response.status, 200, path);
      const html = await readBody(response);
      assert.match(html, new RegExp(`NEXT_REDIRECT;replace;/sign-in\\?next=${encodeURIComponent(path)};`), path);
      assert.equal(html.includes("Workspace console"), false, path);
    }

    const admin = await smokeFetch("/admin");
    assert.equal(admin.status, 200);
    const adminHtml = await readBody(admin);
    assert.match(adminHtml, /NEXT_REDIRECT;replace;\/401\?next=%2Fadmin;/);
    assert.equal(adminHtml.includes("Workspace console"), false);
  });

  it("returns the catalog status pages and a real 404", async () => {
    for (const page of statusPages) {
      const response = await smokeFetch(page.path);
      assert.equal(response.status, page.status, page.path);
      assert.match(await readBody(response), page.text, page.path);
    }

    const missing = await smokeFetch("/this-page-does-not-exist");
    assert.equal(missing.status, 404);
    assert.match(await readBody(missing), /This page is not here/);
  });

  it("keeps signed-in APIs closed without a session", async () => {
    for (const api of closedApis) {
      const response = await smokeFetch(api.path, api.init);
      assert.equal(response.status, 401, api.path);
      assert.equal(await readBody(response), "Sign in to continue.");
    }

    const matchGet = await smokeFetch("/api/match");
    assert.equal(matchGet.status, 405);
  });

  it("sends a browser API visit to the 401 page", async () => {
    const response = await smokeFetch("/api/resumes/missing/pdf", {
      headers: { accept: "text/html" },
    });
    assert.equal(response.status, 307);
    assert.match(response.headers.get("location") ?? "", /\/401\?next=/);
  });

  it("rejects incomplete auth callbacks", async () => {
    const callback = await smokeFetch("/auth/callback");
    assert.equal(callback.status, 307);
    assert.match(callback.headers.get("location") ?? "", /\/auth\/error/);

    const confirm = await smokeFetch("/auth/confirm");
    assert.equal(confirm.status, 307);
    assert.match(confirm.headers.get("location") ?? "", /\/auth\/error/);
  });

  it("publishes robots, sitemap, manifest, and llms text", async () => {
    const robots = await smokeFetch("/robots.txt");
    assert.equal(robots.status, 200);
    const robotsText = await readBody(robots);
    assert.match(robotsText, /Disallow: \/dashboard/);
    assert.match(robotsText, /Sitemap:/);

    const sitemap = await smokeFetch("/sitemap.xml");
    assert.equal(sitemap.status, 200);
    const sitemapText = await readBody(sitemap);
    assert.match(sitemapText, /\/sign-up/);
    assert.match(sitemapText, /\/privacy/);
    assert.equal(sitemapText.includes("/sign-in"), false);
    assert.equal(sitemapText.includes("/api"), false);

    const manifest = await smokeFetch("/manifest.webmanifest");
    assert.equal(manifest.status, 200);
    assert.match(await readBody(manifest), /jobfitAI/);

    const llms = await smokeFetch("/llms.txt");
    assert.equal(llms.status, 200);
    assert.match(await readBody(llms), /jobfitAI/);

    const llmsFull = await smokeFetch("/llms-full.txt");
    assert.equal(llmsFull.status, 200);
  });

  it("negotiates Slovak from Accept-Language when no locale cookie is set", async () => {
    const response = await smokeFetch("/", {
      headers: { "accept-language": "sk-SK,sk;q=0.9" },
    });
    assert.equal(response.status, 200);
    assert.match(await readBody(response), /Preskočiť na obsah/);
    assert.match(response.headers.get("set-cookie") ?? "", /jobfit\.locale=sk/);
  });

  it("sets the browser hardening headers on the home page", async () => {
    const home = await smokeFetch("/");
    assert.equal(home.headers.get("x-content-type-options"), "nosniff");
    assert.equal(home.headers.get("x-frame-options"), "DENY");
    assert.equal(home.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
    assert.equal(home.headers.get("x-powered-by"), null);

    const csp = home.headers.get("content-security-policy") ?? "";
    assert.match(csp, /frame-ancestors 'none'/);
    assert.match(csp, /script-src[^;]*nonce-/);
    assert.match(csp, /style-src 'self' 'unsafe-inline'/);
  });
});
