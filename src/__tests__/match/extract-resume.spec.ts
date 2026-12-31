import { beforeEach, describe, expect, it, vi } from "vitest";

const { extractTextMock } = vi.hoisted(() => ({
  extractTextMock: vi.fn(),
}));

vi.mock("unpdf", () => ({
  extractText: extractTextMock,
}));

import { extractResume } from "@/lib/match/extract-resume";

function makePdfFile(name = "peter-cv.pdf", body = "%PDF-1.4\n1 0 obj\n<<>>\nendobj\n") {
  return new File([body], name, { type: "application/pdf" });
}

describe("extractResume (PDF CV extraction)", () => {
  beforeEach(() => {
    extractTextMock.mockReset();
  });

  it("extracts and normalizes text from a valid PDF CV", async () => {
    extractTextMock.mockResolvedValue({
      text: "Peter Novak\u0000   \nSenior Frontend Engineer\n\n\nBuilt React, TypeScript, Next.js, and Postgres apps for 6 years.",
    });

    const result = await extractResume(makePdfFile("peter-novak-cv.pdf"));

    expect(extractTextMock).toHaveBeenCalledTimes(1);
    expect(result.filename).toBe("peter-novak-cv.pdf");
    expect(result.text).not.toContain("\u0000");
    expect(result.text).not.toContain("\n\n\n");
    expect(result.text).toContain("Senior Frontend Engineer");
    expect(result.text).toContain("React, TypeScript, Next.js");
  });

  it("rejects non-PDF files or invalid PDF headers", async () => {
    const txtFile = new File(["plain text resume content that is long enough"], "cv.txt", {
      type: "text/plain",
    });
    await expect(extractResume(txtFile)).rejects.toThrow(
      "That file is not a PDF. Export the resume as a PDF and try again.",
    );

    const typedPdf = new File(["plain text resume content that is long enough"], "cv.docx", {
      type: "application/pdf",
    });
    await expect(extractResume(typedPdf)).rejects.toThrow(
      "That file is not a PDF. Export the resume as a PDF and try again.",
    );

    const fakePdf = makePdfFile("fake.pdf", "NOT_A_PDF_HEADER");
    await expect(extractResume(fakePdf)).rejects.toThrow(
      "That file is not a PDF. Export the resume as a PDF and try again.",
    );
  });

  it("rejects PDFs with too little readable text", async () => {
    extractTextMock.mockResolvedValue({ text: "Too short" });

    await expect(extractResume(makePdfFile())).rejects.toThrow(
      "Could not read enough text from this PDF.",
    );
  });
});

