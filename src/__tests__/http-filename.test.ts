import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contentDisposition, safeFilename } from "@/lib/http-filename";

describe("safeFilename", () => {
  it("strips paths and header injection characters", () => {
    assert.equal(safeFilename("../../etc/passwd"), "passwd");
    assert.equal(safeFilename('resume".pdf\r\nX-Test: 1'), "resume.pdfX-Test_ 1");
  });

  it("builds a quoted content disposition", () => {
    assert.equal(
      contentDisposition("My Resume.pdf", "inline"),
      'inline; filename="My Resume.pdf"',
    );
  });
});
