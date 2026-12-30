import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { sql } from "drizzle-orm";
import { getDb } from "../server/db";
import { withUserScope } from "../server/db/user-scope";

function loadLocalEnv() {
  try {
    const text = readFileSync(".env.local", "utf8");
    for (const line of text.split("\n")) {
      if (!line || line.startsWith("#") || !line.includes("=")) continue;
      const index = line.indexOf("=");
      const key = line.slice(0, index).trim();
      const value = line.slice(index + 1).trim().replace(/^["']|["']$/g, "");
      if (key && process.env[key] === undefined) process.env[key] = value;
    }
  } catch {
    /* local env is optional */
  }
}

loadLocalEnv();

const configured = Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL);
const stranger = "00000000-0000-4000-8000-000000000099";

function countOf(result: unknown) {
  if (Array.isArray(result)) return Number((result[0] as { n?: number } | undefined)?.n ?? 0);
  if (result && typeof result === "object" && "rows" in result) {
    const rows = (result as { rows: Array<{ n?: number }> }).rows;
    return Number(rows[0]?.n ?? 0);
  }
  return 0;
}

describe("per-user database scope", { skip: !configured }, () => {
  it("hides another account's analyses and resumes", async () => {
    const owners = await getDb().execute(sql`select user_id::text as user_id from analyses limit 1`);
    const owner = Array.isArray(owners)
      ? (owners[0] as { user_id?: string } | undefined)?.user_id
      : (owners as { rows?: Array<{ user_id?: string }> }).rows?.[0]?.user_id;

    const strangerView = await withUserScope(stranger, async (db) => {
      const analyses = await db.execute(sql`select count(*)::int as n from analyses`);
      const resumes = await db.execute(sql`select count(*)::int as n from resumes`);
      const foreign = await db.execute(
        sql`select count(*)::int as n from analyses where user_id <> auth.uid()`,
      );
      return {
        analyses: countOf(analyses),
        resumes: countOf(resumes),
        foreign: countOf(foreign),
      };
    });

    assert.equal(strangerView.analyses, 0);
    assert.equal(strangerView.resumes, 0);
    assert.equal(strangerView.foreign, 0);

    if (!owner) return;

    const ownerView = await withUserScope(owner, async (db) => {
      const analyses = await db.execute(sql`select count(*)::int as n from analyses`);
      const foreign = await db.execute(
        sql`select count(*)::int as n from analyses where user_id <> auth.uid()`,
      );
      return { analyses: countOf(analyses), foreign: countOf(foreign) };
    });

    assert.ok(ownerView.analyses > 0);
    assert.equal(ownerView.foreign, 0);
  });
});
