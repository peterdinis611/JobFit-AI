import { isRateLimitMessage, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit-copy";

export const RESUME_SAVE_FAILED = "Resume was not saved";

export const RESUME_ERRORS = {
  missing: "Choose a PDF resume or paste the resume text, then save.",
  notPdf: "That file is not a PDF. Export the resume as a PDF and try again.",
  empty: "That PDF is empty. Choose another resume file.",
  tooLarge: "Resume files can be at most 4 MB.",
  unreadable:
    "Could not read enough text from this PDF. Try a text PDF exported from the original document.",
  shortText: "Paste the resume text, at least a few paragraphs.",
  longText: "That resume text is too long.",
  storage: "The resume PDF could not be stored. Try saving again.",
} as const;

const expectedMessages = new Set<string>([
  ...Object.values(RESUME_ERRORS),
  "Sign in to continue.",
  RATE_LIMIT_MESSAGE,
  "The workspace could not reach the database. Try again in a moment.",
]);

export function isExpectedActionError(message: string) {
  return expectedMessages.has(message) || isRateLimitMessage(message);
}
