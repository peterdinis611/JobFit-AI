import { RESUME_ERRORS } from "@/lib/resume/errors";

export const PDF_ACCEPT = ".pdf,application/pdf";
export const PDF_MAX_BYTES = 4 * 1024 * 1024;

export type NativePdfDropItem = {
  files?: File[];
  items?: ArrayLike<DataTransferItem> | DataTransferItemList;
};

export function pdfExtension(name: string) {
  const index = name.lastIndexOf(".");
  return index >= 0 ? name.slice(index + 1).toLowerCase() : "";
}

export function formatBytes(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function isPdfMime(type: string) {
  return type === "application/pdf" || type === "application/x-pdf";
}

export function isAllowedPdfType(type: string) {
  return !type || isPdfMime(type) || type === "application/octet-stream";
}

export function validatePdfFileSync(file: File) {
  const ext = pdfExtension(file.name);
  if (ext !== "pdf" || !isAllowedPdfType(file.type)) {
    return RESUME_ERRORS.notPdf;
  }
  if (file.size === 0) return RESUME_ERRORS.empty;
  if (file.size > PDF_MAX_BYTES) return RESUME_ERRORS.tooLarge;
  return null;
}

export async function validatePdfFile(file: File) {
  const problem = validatePdfFileSync(file);
  if (problem) return problem;

  const header = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  const signature = String.fromCharCode(...header);
  if (!signature.startsWith("%PDF")) {
    return RESUME_ERRORS.notPdf;
  }
  return null;
}

function fileItems(item: NativePdfDropItem) {
  if (!item.items) return [];
  return Array.from(item.items as ArrayLike<DataTransferItem>).filter(
    (entry) => entry.kind === "file",
  );
}

export function inspectNativePdfDrop(item: NativePdfDropItem) {
  const files = item.files ?? [];
  if (files.length > 1) {
    return { ok: false as const, reason: "Drop one PDF at a time." };
  }
  if (files.length === 1) {
    const problem = validatePdfFileSync(files[0]);
    return problem
      ? { ok: false as const, reason: problem }
      : { ok: true as const, reason: null };
  }

  const items = fileItems(item);
  if (items.length > 1) {
    return { ok: false as const, reason: "Drop one PDF at a time." };
  }
  if (items.length === 1) {
    const type = items[0]?.type ?? "";
    if (type && !isPdfMime(type)) {
      return { ok: false as const, reason: RESUME_ERRORS.notPdf };
    }
  }

  return { ok: true as const, reason: null };
}

export function firstNativeFile(item: NativePdfDropItem) {
  return item.files?.[0] ?? null;
}
