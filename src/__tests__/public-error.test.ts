import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { publicErrorMessage } from "@/lib/public-error";

describe("publicErrorMessage", () => {
  it("keeps a short user-facing message", () => {
    assert.equal(
      publicErrorMessage("Save a resume first.", "The comparison could not finish."),
      "Save a resume first.",
    );
  });

  it("hides framework and cache internals", () => {
    assert.equal(
      publicErrorMessage(
        "updateTag can only be called from within a Server Action. To invalidate cache tags in Route Handlers or other contexts, use revalidateTag instead.",
        "The comparison could not finish. Retry when you are ready.",
      ),
      "The comparison could not finish. Retry when you are ready.",
    );
  });
});
