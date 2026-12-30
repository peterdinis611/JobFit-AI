import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resumeObjectPath } from "@/lib/resume/storage";

describe("resume storage path", () => {
  it("stores each resume under the owner folder", () => {
    assert.equal(
      resumeObjectPath(
        "11111111-1111-4111-8111-111111111111",
        "22222222-2222-4222-8222-222222222222",
      ),
      "11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222.pdf",
    );
  });

  it("rejects a path-like user id or resume id", () => {
    assert.throws(() =>
      resumeObjectPath("../secret", "22222222-2222-4222-8222-222222222222"),
    );
    assert.throws(() =>
      resumeObjectPath("11111111-1111-4111-8111-111111111111", "../secret"),
    );
  });
});
