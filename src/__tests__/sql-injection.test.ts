import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { eq } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";
import { isRecordId } from "@/lib/record-id";
import {
  consumeRateLimit,
  resetRateLimitStore,
  safeRateLimitKey,
} from "@/lib/rate-limit";
import { analyses } from "@/server/db/schema";

const INJECTION = "'; drop table analyses; --";
const VALID_ID = "11111111-1111-4111-8111-111111111111";
const dialect = new PgDialect();

function walk(dir: string, acc: string[] = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules") continue;
      walk(full, acc);
      continue;
    }
    if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      acc.push(full);
    }
  }
  return acc;
}

describe("record ids", () => {
  it("accepts UUID record ids and rejects injection payloads", () => {
    assert.equal(isRecordId(VALID_ID), true);
    assert.equal(isRecordId(INJECTION), false);
    assert.equal(isRecordId(`${VALID_ID} OR 1=1`), false);
    assert.equal(isRecordId(""), false);
    assert.equal(isRecordId(null), false);
  });
});

describe("parameterized SQL", () => {
  it("keeps rate-limit keys in bound parameters", () => {
    const query = dialect.sqlToQuery(sql`
      insert into rate_limits (key, count, reset_at)
      values ${sql.join(
        [sql`(${INJECTION}, 1, ${"2027-01-01T00:00:00.000Z"})`],
        sql`, `,
      )}
    `);
    assert.equal(query.sql.includes("drop table"), false);
    assert.equal(query.params.includes(INJECTION), true);
    assert.match(query.sql, /\$1/);
  });

  it("keeps lookup ids in bound parameters", () => {
    const query = dialect.sqlToQuery(eq(analyses.id, INJECTION).getSQL());
    assert.equal(query.sql.includes("drop table"), false);
    assert.equal(query.params.includes(INJECTION), true);
  });

  it("keeps JWT scope values in bound parameters", () => {
    const query = dialect.sqlToQuery(
      sql`select set_config('request.jwt.claim.sub', ${INJECTION}, true), set_config('request.jwt.claims', ${INJECTION}, true), set_config('role', 'authenticated', true)`,
    );
    assert.equal(query.sql.includes("drop table"), false);
    assert.equal(query.params.includes(INJECTION), true);
    assert.match(query.sql, /\$1/);
    assert.match(query.sql, /\$2/);
  });

  it("keeps expired rate-limit cleanup free of interpolated keys", () => {
    const query = dialect.sqlToQuery(sql`
      delete from rate_limits
      where reset_at < now() - interval '1 hour'
    `);
    assert.equal(query.sql.includes("drop table"), false);
    assert.equal(query.params.length, 0);
  });
});

describe("rate-limit keys", () => {
  it("rejects oversized keys and control characters", () => {
    assert.equal(safeRateLimitKey("auth:sign-in:user@example.com"), "auth:sign-in:user@example.com");
    assert.equal(safeRateLimitKey(INJECTION), INJECTION);
    assert.equal(safeRateLimitKey(`${"a".repeat(513)}`), "invalid");
    assert.equal(safeRateLimitKey("burst:\n203.0.113.8"), "invalid");
    assert.equal(safeRateLimitKey(""), "invalid");
  });

  it("collapses unsafe keys into one bucket", () => {
    resetRateLimitStore();
    assert.equal(consumeRateLimit(`${"a".repeat(513)}`, 1, 60_000, 1_000).ok, true);
    assert.equal(consumeRateLimit("burst:\n203.0.113.8", 1, 60_000, 1_100).ok, false);
  });
});

describe("SQL source scan", () => {
  it("forbids raw or unsafe SQL helpers", () => {
    const offenders: string[] = [];
    for (const file of walk(path.join(process.cwd(), "src"))) {
      const text = readFileSync(file, "utf8");
      if (/\bsql\.(raw|unsafe)\s*\(/.test(text) || /\.unsafe\s*\(/.test(text)) {
        offenders.push(path.relative(process.cwd(), file));
      }
    }
    assert.deepEqual(offenders, []);
  });
});
