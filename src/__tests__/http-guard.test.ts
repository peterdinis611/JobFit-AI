import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hasAmbiguousRequestFraming } from "@/lib/http-guard";

describe("hasAmbiguousRequestFraming", () => {
  it("accepts a normal content-length request", () => {
    assert.equal(hasAmbiguousRequestFraming(new Headers({ "content-length": "12" })), false);
  });

  it("rejects requests that mix length and transfer encoding", () => {
    assert.equal(
      hasAmbiguousRequestFraming(
        new Headers({
          "content-length": "12",
          "transfer-encoding": "chunked",
        }),
      ),
      true,
    );
  });

  it("rejects comma-separated or non-chunked transfer encodings", () => {
    assert.equal(hasAmbiguousRequestFraming(new Headers({ "content-length": "12, 12" })), true);
    assert.equal(hasAmbiguousRequestFraming(new Headers({ "transfer-encoding": "chunked, identity" })), true);
    assert.equal(hasAmbiguousRequestFraming(new Headers({ "transfer-encoding": "gzip" })), true);
  });
});
