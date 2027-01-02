import assert from "node:assert/strict";
import { describe, it } from "node:test";

const baseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";

async function statusOf(path: string, headers?: HeadersInit) {
  const response = await fetch(`${baseUrl}${path}`, {
    redirect: "manual",
    headers,
  });
  return response;
}

async function serverUp() {
  try {
    const response = await fetch(baseUrl, { redirect: "manual" });
    return response.status > 0;
  } catch {
    return false;
  }
}

describe("live status codes", () => {
  it("returns catalog HTTP statuses and API auth errors", async (t) => {
    if (!(await serverUp())) {
      t.skip("dev server is not running");
      return;
    }

    assert.equal((await statusOf("/401")).status, 401);
    assert.equal((await statusOf("/404")).status, 404);
    assert.equal((await statusOf("/429")).status, 429);
    assert.equal((await statusOf("/500")).status, 500);
    assert.equal((await statusOf("/502")).status, 502);
    assert.equal((await statusOf("/503")).status, 503);

    const api = await statusOf("/api/resumes/missing/pdf");
    assert.equal(api.status, 401);
    assert.equal(await api.text(), "Sign in to continue.");

    const browserApi = await statusOf("/api/resumes/missing/pdf", {
      accept: "text/html",
    });
    assert.equal(browserApi.status, 307);
    assert.match(browserApi.headers.get("location") ?? "", /\/401\?next=/);

    const home = await statusOf("/");
    assert.equal(home.headers.get("x-content-type-options"), "nosniff");
    assert.equal(home.headers.get("x-frame-options"), "DENY");
    const csp = home.headers.get("content-security-policy") ?? "";
    assert.match(csp, /frame-ancestors 'none'/);
    assert.match(csp, /script-src[^;]*nonce-/);
    assert.match(csp, /style-src 'self' 'unsafe-inline'/);
    assert.equal(home.headers.get("x-powered-by"), null);

    const landing = await fetch(`${baseUrl}/`);
    const html = await landing.text();
    assert.match(html, /Import a job link or paste an opening/);

    const signIn = await fetch(`${baseUrl}/sign-in`);
    assert.equal(signIn.status, 200);
    assert.match(await signIn.text(), /Return to your resume and the next job opening/);

    const dashboard = await statusOf("/dashboard");
    if (dashboard.status === 307 || dashboard.status === 303 || dashboard.status === 302) {
      assert.match(dashboard.headers.get("location") ?? "", /\/sign-in/);
    } else {
      assert.equal(dashboard.status, 200);
    }

    const match = await fetch(`${baseUrl}/api/match`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jobText:
          "Senior Frontend Engineer. Build React products with TypeScript, Next.js, and a shared design system for a remote team.",
      }),
    });
    assert.equal(match.status, 401);
  });
});
