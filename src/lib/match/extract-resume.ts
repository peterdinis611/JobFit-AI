import { extractText } from "unpdf";
import { safeFilename } from "@/lib/http-filename";
import { looksLikePdf } from "@/lib/pdf-file";
import { RESUME_ERRORS } from "@/lib/resume/errors";

const MAX_BYTES = 4 * 1024 * 1024;

export type ExtractedResume = {
  filename: string;
  text: string;
};

function extension(name: string) {
  const index = name.lastIndexOf(".");
  return index >= 0 ? name.slice(index + 1).toLowerCase() : "";
}

function clean(text: string) {
  // biome-ignore lint/suspicious/noControlCharactersInRegex: strip NUL bytes from extracted resume text
  return text.replace(/\u0000/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

export async function extractResume(file: File): Promise<ExtractedResume> {
  if (file.size === 0) throw new Error(RESUME_ERRORS.empty);
  if (file.size > MAX_BYTES) throw new Error(RESUME_ERRORS.tooLarge);

  const filename = safeFilename(file.name || "resume.pdf", "resume.pdf");
  const ext = extension(filename);
  if (ext !== "pdf") {
    throw new Error(RESUME_ERRORS.notPdf);
  }
  if (
    file.type &&
    file.type !== "application/pdf" &&
    file.type !== "application/x-pdf" &&
    file.type !== "application/octet-stream"
  ) {
    throw new Error(RESUME_ERRORS.notPdf);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!looksLikePdf(bytes)) {
    throw new Error(RESUME_ERRORS.notPdf);
  }
  const extracted = await extractText(bytes, { mergePages: true });
  const cleaned = clean(extracted.text);
  if (cleaned.length < 80) {
    throw new Error(RESUME_ERRORS.unreadable);
  }
  return { filename, text: cleaned.slice(0, 40000) };
}
