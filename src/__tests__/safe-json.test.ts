import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseJsonSafe } from "@/lib/safe-json";

describe("parseJsonSafe", () => {
  it("drops prototype keys from untrusted JSON", () => {
    const parsed = parseJsonSafe(
      '{"ok":true,"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}}}',
    ) as { ok: boolean; constructor?: unknown };

    assert.equal(parsed.ok, true);
    assert.equal(Object.getPrototypeOf(parsed), Object.prototype);
    assert.equal(({} as { polluted?: boolean }).polluted, undefined);
    assert.equal(Object.hasOwn(parsed, "__proto__"), false);
    assert.equal(Object.hasOwn(parsed, "constructor"), false);
  });
});
