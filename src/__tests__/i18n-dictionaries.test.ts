import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fill, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { cs } from "@/lib/i18n/dictionaries/cs";
import { en } from "@/lib/i18n/dictionaries/en";
import { sk } from "@/lib/i18n/dictionaries/sk";

function keysOf(value: unknown, prefix = ""): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => keysOf(item, `${prefix}[${index}]`));
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, nested]) =>
      keysOf(nested, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [prefix];
}

function leavesOf(value: unknown, prefix = ""): Array<[string, unknown]> {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => leavesOf(item, `${prefix}[${index}]`));
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, nested]) =>
      leavesOf(nested, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [[prefix, value]];
}

describe("i18n dictionaries", () => {
  it("keeps English, Slovak, and Czech on the same keys", () => {
    const english = keysOf(en).sort();
    assert.deepEqual(keysOf(sk).sort(), english);
    assert.deepEqual(keysOf(cs).sort(), english);
    assert.ok(english.length > 200);
  });

  it("keeps every translated leaf a non-empty string", () => {
    for (const locale of locales) {
      for (const [key, value] of leavesOf(getDictionary(locale))) {
        assert.equal(typeof value, "string", `${locale}.${key}`);
        assert.ok(String(value).trim().length > 0, `${locale}.${key}`);
      }
    }
  });

  it("fills numbered copy without leaving placeholders", () => {
    assert.equal(fill("Retry in {seconds}s", { seconds: 12 }), "Retry in 12s");
    assert.equal(fill("Hello {name}", {}), "Hello ");
  });
});
