import { RESUME_ERRORS } from "@/lib/resume/errors";

const MIN_RESUME_TEXT = 80;
const MAX_RESUME_TEXT = 40000;

export function pastedResumeText(raw: string) {
  // biome-ignore lint/suspicious/noControlCharactersInRegex: strip NUL bytes from pasted resume text
  const text = raw.replace(/\u0000/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (text.length < MIN_RESUME_TEXT) {
    throw new Error(RESUME_ERRORS.shortText);
  }
  if (text.length > MAX_RESUME_TEXT) {
    throw new Error(RESUME_ERRORS.longText);
  }
  return {
    filename: "pasted-resume.txt",
    text,
  };
}
