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

export function validatePdfFileSync(file: File) {
  const ext = pdfExtension(file.name);
  const namedPdf = ext === "pdf";
  const typedPdf = isPdfMime(file.type);
  if (!namedPdf && !typedPdf) {
    return "Upload a PDF resume.";
  }
  if (file.size === 0) return "That file is empty.";
  if (file.size > PDF_MAX_BYTES) return "Resume files can be at most 4 MB.";
  return null;
}

export async function validatePdfFile(file: File) {
  const problem = validatePdfFileSync(file);
  if (problem) return problem;

  const header = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  const signature = String.fromCharCode(...header);
  if (!signature.startsWith("%PDF")) {
    return "That file is not a PDF.";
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
      return { ok: false as const, reason: "Upload a PDF resume." };
    }
  }

  return { ok: true as const, reason: null };
}

export function firstNativeFile(item: NativePdfDropItem) {
  return item.files?.[0] ?? null;
}
