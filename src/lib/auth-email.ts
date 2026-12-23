import { getSiteUrl } from "@/lib/site";

export function confirmationRedirectUrl() {
  return `${getSiteUrl()}/auth/callback`;
}

export function safeNextPath(value: string | null | undefined, fallback = "/dashboard") {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}

export function authError(message: string, code?: string) {
  const lower = message.toLowerCase();
  if (code === "email_address_not_authorized" || lower.includes("not authorized")) {
    return "Supabase will not send mail to this address yet. Add custom SMTP, or use a team email.";
  }
  if (
    code === "over_email_send_rate_limit" ||
    lower.includes("rate limit") ||
    lower.includes("only request this after")
  ) {
    return "The confirmation email limit is used up. Wait, then try again.";
  }
  if (lower.includes("error sending") && lower.includes("email")) {
    return "The confirmation email could not be sent. Check Auth SMTP in Supabase.";
  }
  if (lower.includes("invalid") && lower.includes("email")) {
    return "Supabase rejected this email. Use a real address.";
  }
  if (lower.includes("already registered")) {
    return "This email already has an account. Sign in.";
  }
  if (lower.includes("invalid login")) {
    return "Email or password does not match.";
  }
  if (lower.includes("email not confirmed")) {
    return "Confirm your email, then sign in.";
  }
  return message;
}
