import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";

const root = resolve(import.meta.dirname, "../..");

function read(path: string) {
  return readFileSync(resolve(root, path), "utf8");
}

describe("slow reload shortcuts", () => {
  it("strips client session headers and forwards the verified user", () => {
    const proxy = read("src/proxy.ts");
    const auth = read("src/lib/auth.ts");
    assert.match(proxy, /requestHeaders\.delete\(SESSION_USER_HEADER\)/);
    assert.match(proxy, /requestHeaders\.delete\(SESSION_EMAIL_HEADER\)/);
    assert.match(proxy, /requestHeaders\.set\(SESSION_USER_HEADER, userId\)/);
    assert.match(auth, /headerStore\.get\(SESSION_USER_HEADER\)/);
    assert.match(auth, /isRecordId\(headerId\)/);
  });

  it("keeps settings and resume PDF off the heavy revision list", () => {
    const settings = read("src/app/(app)/settings/page.tsx");
    const pdf = read("src/app/api/resumes/[id]/pdf/route.ts");
    assert.match(settings, /getDashboardProfile/);
    assert.equal(settings.includes("getProfile"), false);
    assert.match(pdf, /getResumePdfPayload/);
    assert.equal(pdf.includes("listResumeRevisions"), false);
  });

  it("keeps workspace reads on the remote Next cache", () => {
    const queries = read("src/server/db/queries.ts");
    const workspace = read("src/lib/workspace.ts");
    const config = read("next.config.ts");
    assert.match(queries, /"use cache: remote"/);
    assert.equal(workspace.includes("workspaceIndexMemory"), false);
    assert.equal(workspace.includes("resumePdfCache"), false);
    assert.match(config, /cache-handlers\/file\.cjs/);
  });

  it("keeps a larger pool, a match gate, and hover prefetch under load", () => {
    const db = read("src/server/db/index.ts");
    const cache = read("cache-handlers/file.cjs");
    const shell = read("src/components/app/app-shell.tsx");
    const rateLimit = read("src/lib/rate-limit.ts");
    const run = read("src/lib/match/run.ts");
    assert.match(db, /DATABASE_POOL_MAX/);
    assert.match(db, /getRateLimitDb/);
    assert.match(cache, /MAX_ENTRIES = 4_000/);
    assert.match(cache, /refreshTags/);
    assert.equal(shell.includes('kind: "full"'), true);
    assert.equal(shell.includes("for (const route of appNavRoutes)"), false);
    assert.match(rateLimit, /consumeRateLimits\(checks\)/);
    assert.match(run, /withMatchSlot/);
  });
});

