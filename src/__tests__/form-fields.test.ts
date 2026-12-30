import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFormFile } from "@/lib/form/fields";

describe("readFormFile", () => {
  it("ignores the empty file that a cleared PDF input still submits", () => {
    const form = new FormData();
    form.set("resume", new File([], "", { type: "application/octet-stream" }));
    assert.equal(readFormFile(form, "resume"), undefined);
  });

  it("keeps a real PDF file from the form", () => {
    const form = new FormData();
    const pdf = new File(["%PDF-1.4"], "resume.pdf", { type: "application/pdf" });
    form.set("resume", pdf);
    assert.equal(readFormFile(form, "resume")?.name, "resume.pdf");
  });
});
