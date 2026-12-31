import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { RESUME_ERRORS } from "@/lib/resume/errors";
import { validatePdfFile, validatePdfFileSync } from "@/lib/resume/pdf-file";

describe("PDF upload checks", () => {
  it("accepts a named PDF with a PDF header", async () => {
    const file = new File(["%PDF-1.4\nresume"], "peter-cv.pdf", {
      type: "application/pdf",
    });
    assert.equal(validatePdfFileSync(file), null);
    assert.equal(await validatePdfFile(file), null);
  });

  it("rejects other file types even when the picker allows them", async () => {
    const docx = new File(["PK"], "resume.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    const renamed = new File(["not a pdf"], "resume.pdf", { type: "text/plain" });
    const image = new File(["%PDF-1.4"], "scan.png", { type: "image/png" });

    assert.equal(validatePdfFileSync(docx), RESUME_ERRORS.notPdf);
    assert.equal(validatePdfFileSync(renamed), RESUME_ERRORS.notPdf);
    assert.equal(validatePdfFileSync(image), RESUME_ERRORS.notPdf);
    assert.equal(await validatePdfFile(renamed), RESUME_ERRORS.notPdf);
  });
});
