import { extractText } from "unpdf";
import { safeFilename } from "@/lib/http-filename";
import { looksLikePdf } from "@/lib/pdf-file";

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
  return text.replace(/\u0000/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

export async function extractResume(file: File): Promise<ExtractedResume> {
  if (file.size === 0) throw new Error("The file is empty.");
  if (file.size > MAX_BYTES) throw new Error("Resume files can be at most 4 MB.");

  const filename = safeFilename(file.name || "resume.pdf", "resume.pdf");
  const ext = extension(filename);
  if (ext !== "pdf" && file.type !== "application/pdf") {
    throw new Error("Upload a PDF resume.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!looksLikePdf(bytes)) {
    throw new Error("Upload a PDF resume.");
  }
  const extracted = await extractText(bytes, { mergePages: true });
  const cleaned = clean(extracted.text);
  if (cleaned.length < 80) {
    throw new Error("Could not read enough text from this PDF. Try another resume file.");
  }
  return { filename, text: cleaned.slice(0, 40000) };
}
