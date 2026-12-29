import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isDatabaseError, isTransientDbError, withDbRetry } from "@/lib/db-retry";

describe("db retry", () => {
  it("treats statement timeout 57014 as a transient database error", async () => {
    const error = Object.assign(new Error("canceling statement due to statement timeout"), {
      code: "57014",
    });
    assert.equal(isDatabaseError(error), true);
    assert.equal(isTransientDbError(error), true);

    let attempts = 0;
    const result = await withDbRetry(async () => {
      attempts += 1;
      if (attempts < 2) throw error;
      return "ok";
    });
    assert.equal(result, "ok");
    assert.equal(attempts, 2);
  });
});
