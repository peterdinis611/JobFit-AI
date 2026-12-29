import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatWhen } from "@/lib/format-date";

describe("formatWhen", () => {
  it("formats ISO timestamps deterministically in UTC", () => {
    assert.equal(formatWhen("2026-12-23T18:55:00.000Z"), "23 Dec 2026, 18:55");
    assert.equal(formatWhen("2026-01-05T04:09:12.000Z"), "5 Jan 2026, 04:09");
  });

  it("returns the input string when the date is invalid", () => {
    assert.equal(formatWhen("not-a-date"), "not-a-date");
  });
});

