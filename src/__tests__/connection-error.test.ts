import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isConnectionError } from "@/lib/connection-error";

describe("isConnectionError", () => {
  it("treats statement timeout 57014 as a retryable timeout", () => {
    const error = Object.assign(new Error("canceling statement due to statement timeout"), {
      code: "57014",
    });
    assert.equal(isConnectionError(error), true);
  });

  it("still recognizes a dropped fetch", () => {
    assert.equal(isConnectionError(new TypeError("Failed to fetch")), true);
  });
});
