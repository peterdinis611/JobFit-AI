"use server";

import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { z } from "zod";
import { authAction } from "@/lib/safe-action";
import { authError } from "@/lib/auth-email";
import { refreshProfileCache } from "@/lib/cache-tags";
import { assertRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { createServerSupabase } from "@/lib/supabase/server";
import { normalizeDisplayName, normalizeEmail } from "@/lib/normalize";
import { deleteWorkspace, updateDisplayName } from "@/lib/workspace";

const accountSchema = z.object({
  displayName: z
    .string()
    .transform(normalizeDisplayName)
    .pipe(z.string().min(1, "Enter a name.").max(80)),
  email: z.string().transform(normalizeEmail).pipe(z.email("Enter a valid email.")),
});

const passwordSchema = z.object({
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password is too long."),
});

export const updateAccountAction = authAction
  .inputSchema(accountSchema)
  .action(async ({ parsedInput, ctx }) => {
    await assertRateLimit(`account:update:${ctx.user.id}`, RATE_LIMITS.account.limit, RATE_LIMITS.account.windowMs);
    const supabase = await createServerSupabase();
    if (!supabase) throw new Error("Supabase is not connected yet.");
    await updateDisplayName(ctx.user.id, parsedInput.displayName);
    const { error } = await supabase.auth.updateUser({
      email: parsedInput.email,
      data: { display_name: parsedInput.displayName },
    });
    if (error) throw new Error(authError(error.message, error.code));
    refreshProfileCache(ctx.user.id);
    return {
      ok: true,
      notice:
        parsedInput.email === ctx.user.email
          ? "Account details saved."
          : "Account details saved. Confirm the new email if a message arrives.",
    };
  });

export const changePasswordAction = authAction
  .inputSchema(passwordSchema)
  .action(async ({ parsedInput, ctx }) => {
    await assertRateLimit(`account:password:${ctx.user.id}`, RATE_LIMITS.account.limit, RATE_LIMITS.account.windowMs);
    const supabase = await createServerSupabase();
    if (!supabase) throw new Error("Supabase is not connected yet.");
    const { error } = await supabase.auth.updateUser({ password: parsedInput.password });
    if (error) throw new Error(authError(error.message, error.code));
    return { ok: true, notice: "Password updated." };
  });

export const deleteAccountAction = authAction.action(async ({ ctx }) => {
  await assertRateLimit(`account:delete:${ctx.user.id}`, RATE_LIMITS.account.limit, RATE_LIMITS.account.windowMs);
  await deleteWorkspace(ctx.user.id);
  const supabase = await createServerSupabase();
  if (supabase) await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/", RedirectType.replace);
});
