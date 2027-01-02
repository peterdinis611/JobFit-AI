"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { z } from "zod";
import { actionClient } from "@/lib/safe-action";
import { confirmationRedirectUrl, authError, safeAuthNext } from "@/lib/auth-email";
import {
  isPasswordResetExpired,
  PASSWORD_RESET_EXPIRED,
} from "@/lib/password-reset";
import { normalizeDisplayName, normalizeEmail } from "@/lib/normalize";
import { postAuthPath } from "@/lib/post-auth";
import { assertRateLimits, RATE_LIMITS } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request-ip";
import { createServerSupabase } from "@/lib/supabase/server";
import { ensureProfile } from "@/lib/auth";

const passwordField = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(128, "Password is too long.");

const emailField = z.string().transform(normalizeEmail).pipe(z.email("Enter a valid email."));

const credentialsSchema = z.object({
  email: emailField,
  password: passwordField,
  next: z.string().optional(),
});

async function requestIp() {
  return clientIp(await headers());
}

const signUpSchema = credentialsSchema.extend({
  displayName: z.string().trim().max(80).optional().transform((value) =>
    value ? normalizeDisplayName(value) : value,
  ),
});

const resendSchema = z.object({
  email: emailField,
});

const resetRequestSchema = z.object({
  email: emailField,
});

const passwordSchema = z.object({
  password: passwordField,
});

export const signUpAction = actionClient
  .inputSchema(signUpSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createServerSupabase();
    if (!supabase) throw new Error("Supabase is not connected yet.");
    const ip = await requestIp();
    const email = parsedInput.email;
    await assertRateLimits([
      { key: `auth:sign-up:ip:${ip}`, limit: RATE_LIMITS.emailIp.limit, windowMs: RATE_LIMITS.emailIp.windowMs },
      { key: `auth:sign-up:${email}`, limit: RATE_LIMITS.email.limit, windowMs: RATE_LIMITS.email.windowMs },
    ]);

    const displayName =
      parsedInput.displayName || normalizeDisplayName(parsedInput.email.split("@")[0] || "") || "You";
    const { data, error } = await supabase.auth.signUp({
      email: parsedInput.email,
      password: parsedInput.password,
      options: {
        data: { display_name: displayName },
        emailRedirectTo: confirmationRedirectUrl(),
      },
    });
    if (error) throw new Error(authError(error.message, error.code));
    if (data.user) await ensureProfile(data.user.id, displayName);
    if (!data.session) {
      return { notice: "Account created. Confirm your email, then sign in." };
    }
    redirect(await postAuthPath(data.user?.id ?? data.session.user.id));
  });

export const signInAction = actionClient
  .inputSchema(credentialsSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createServerSupabase();
    if (!supabase) throw new Error("Supabase is not connected yet.");
    const ip = await requestIp();
    const email = parsedInput.email;
    await assertRateLimits([
      { key: `auth:sign-in:ip:${ip}`, limit: RATE_LIMITS.authIp.limit, windowMs: RATE_LIMITS.authIp.windowMs },
      { key: `auth:sign-in:${email}`, limit: RATE_LIMITS.auth.limit, windowMs: RATE_LIMITS.auth.windowMs },
    ]);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsedInput.email,
      password: parsedInput.password,
    });
    if (error) throw new Error(authError(error.message, error.code));
    if (data.user) {
      await ensureProfile(
        data.user.id,
        normalizeDisplayName(
          String(data.user.user_metadata?.display_name ?? parsedInput.email.split("@")[0] ?? "You"),
        ) || "You",
      );
    }
    const fallback = data.user ? await postAuthPath(data.user.id) : "/onboarding";
    redirect(safeAuthNext(parsedInput.next, fallback));
  });

export const resendConfirmationAction = actionClient
  .inputSchema(resendSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createServerSupabase();
    if (!supabase) throw new Error("Supabase is not connected yet.");
    const ip = await requestIp();
    const email = parsedInput.email;
    await assertRateLimits([
      { key: `auth:resend:ip:${ip}`, limit: RATE_LIMITS.emailIp.limit, windowMs: RATE_LIMITS.emailIp.windowMs },
      { key: `auth:resend:${email}`, limit: RATE_LIMITS.email.limit, windowMs: RATE_LIMITS.email.windowMs },
    ]);

    const { error } = await supabase.auth.resend({
      type: "signup",
      email: parsedInput.email,
      options: { emailRedirectTo: confirmationRedirectUrl() },
    });
    if (error) throw new Error(authError(error.message, error.code));
    return { notice: "Confirmation email sent. Check your inbox and spam." };
  });

export const signOutAction = actionClient.action(async () => {
  const supabase = await createServerSupabase();
  if (supabase) await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/", RedirectType.replace);
});

export const requestPasswordResetAction = actionClient
  .inputSchema(resetRequestSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createServerSupabase();
    if (!supabase) throw new Error("Supabase is not connected yet.");
    const ip = await requestIp();
    const email = parsedInput.email;
    await assertRateLimits([
      { key: `auth:reset:ip:${ip}`, limit: RATE_LIMITS.emailIp.limit, windowMs: RATE_LIMITS.emailIp.windowMs },
      { key: `auth:reset:${email}`, limit: RATE_LIMITS.email.limit, windowMs: RATE_LIMITS.email.windowMs },
    ]);
    const { getSiteUrl } = await import("@/lib/site");
    const { error } = await supabase.auth.resetPasswordForEmail(parsedInput.email, {
      redirectTo: `${getSiteUrl()}/auth/callback?next=/reset-password`,
    });
    if (error) throw new Error(authError(error.message, error.code));
    return {
      notice: "If that email has an account, a reset link is on the way. It expires after 15 minutes.",
    };
  });

export const updatePasswordAction = actionClient
  .inputSchema(passwordSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createServerSupabase();
    if (!supabase) throw new Error("Supabase is not connected yet.");
    const ip = await requestIp();
    await assertRateLimits([
      { key: `auth:password:ip:${ip}`, limit: RATE_LIMITS.account.limit, windowMs: RATE_LIMITS.account.windowMs },
    ]);
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw new Error("Open the reset link again, then set a new password.");
    if (isPasswordResetExpired(data.user.recovery_sent_at)) {
      await supabase.auth.signOut();
      throw new Error(PASSWORD_RESET_EXPIRED);
    }
    const { error } = await supabase.auth.updateUser({ password: parsedInput.password });
    if (error) throw new Error(authError(error.message, error.code));
    redirect(await postAuthPath(data.user.id));
  });
