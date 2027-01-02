import { fill } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { parseRateLimitWait } from "@/lib/rate-limit-copy";
import { RESUME_ERRORS } from "@/lib/resume/errors";

const known = [
  [RESUME_ERRORS.missing, "errMissing"],
  [RESUME_ERRORS.notPdf, "errNotPdf"],
  [RESUME_ERRORS.empty, "errEmpty"],
  [RESUME_ERRORS.tooLarge, "errTooLarge"],
  [RESUME_ERRORS.unreadable, "errUnreadable"],
  [RESUME_ERRORS.shortText, "errShort"],
  [RESUME_ERRORS.longText, "errLong"],
  [RESUME_ERRORS.storage, "errStorage"],
] as const;

export function localizeMessage(dict: Dictionary, message: string | null | undefined) {
  const text = message?.trim() ?? "";
  if (!text) return text;

  for (const [english, key] of known) {
    if (text === english) return dict.extra[key];
  }

  if (text === "Sign in to continue.") return dict.common.signInContinue;
  if (text === "That analysis is no longer available.") return dict.extra.analysisGone;
  if (text === "Save a resume first.") return dict.extra.saveResumeFirst;
  if (text === "Supabase is not connected yet.") return dict.extra.supabaseMissing;
  if (text === "The workspace could not reach the database. Try again in a moment.") {
    return dict.extra.dbDown;
  }
  if (text === "Password updated.") return dict.extra.passwordUpdated;
  if (text === "Account created. Confirm your email, then sign in.") return dict.extra.accountCreated;
  if (text === "Search profile saved.") return dict.settings.searchSaved;
  if (text === "Enter a name.") return dict.onboarding.errName;
  if (text === "Add at least one role.") return dict.onboarding.errRole;
  if (text === "Pick at least one work mode.") return dict.onboarding.errWorkMode;
  if (text === "Confirmation email sent. Check your inbox and spam.") return dict.extra.confirmSent;
  if (
    text === "If that email has an account, a reset link is on the way." ||
    text === "If that email has an account, a reset link is on the way. It expires after 15 minutes."
  ) {
    return dict.extra.resetSent;
  }
  if (text === "Open the reset link again, then set a new password.") return dict.extra.resetAgain;
  if (text === "This reset link expired after 15 minutes. Request another.") {
    return dict.extra.resetExpired;
  }
  if (text === "The connection timed out") return dict.common.timedOut;
  if (text === "The comparison queue is full. Retry in a few seconds.") return dict.common.matchBusy;
  if (text === "The request did not finish. Retry to load this view again.") {
    return dict.common.timedOutDetail;
  }
  if (text === "Check the form and try again.") return dict.common.formCheck;
  if (text === "Opening details saved.") return dict.analyses.detailsSaved;
  if (text === "Analysis deleted.") return dict.analyses.deleted;
  if (text === "Saved resume and job text removed.") return dict.analyses.textsRemoved;
  if (text === "The resume preview could not be prepared.") return dict.analyses.previewFailed;
  if (text === "The cover letter could not be rewritten.") return dict.analyses.rewriteFailed;
  if (text === "Cover letter updated.") return dict.analyses.letterUpdated;
  if (text === "This resume is now used for comparisons.") return dict.resume.usedNow;
  if (text === "Resume name saved.") return dict.resume.nameSaved;
  if (text === "Earlier resume text restored.") return dict.resume.restored;
  if (text === "Resume removed. Upload your own PDF when you are ready.") return dict.resume.removed;
  if (text === "Email or password does not match.") return dict.extra.badCredentials;
  if (text === "Confirm your email, then sign in.") return dict.extra.emailUnconfirmed;
  if (text === "This email already has an account. Sign in.") return dict.extra.emailTaken;
  if (text === "Supabase rejected this email. Use a real address.") return dict.extra.emailRejected;
  if (text === "The confirmation email limit is used up. Wait, then try again.") {
    return dict.extra.confirmLimit;
  }
  if (text === "The confirmation email could not be sent. Check Auth SMTP in Supabase.") {
    return dict.extra.confirmSendFailed;
  }
  if (text === "Supabase will not send mail to this address yet. Add custom SMTP, or use a team email.") {
    return dict.extra.mailNotAuthorized;
  }

  const wait = parseRateLimitWait(text);
  if (wait > 0) return fill(dict.extra.rateLimitWait, { seconds: wait });
  if (text.startsWith("Too many requests.")) return dict.extra.rateLimit;

  return text;
}

export function resumeErrorCopy(dict: Dictionary) {
  return {
    missing: dict.extra.errMissing,
    notPdf: dict.extra.errNotPdf,
    empty: dict.extra.errEmpty,
    tooLarge: dict.extra.errTooLarge,
    unreadable: dict.extra.errUnreadable,
    shortText: dict.extra.errShort,
    longText: dict.extra.errLong,
    storage: dict.extra.errStorage,
  };
}
