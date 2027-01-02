export const PASSWORD_RESET_TTL_MS = 15 * 60 * 1000;

export const PASSWORD_RESET_EXPIRED =
  "This reset link expired after 15 minutes. Request another.";

export function isPasswordResetExpired(
  sentAt: string | null | undefined,
  now = Date.now(),
) {
  if (!sentAt) return false;
  const sent = Date.parse(sentAt);
  if (!Number.isFinite(sent)) return true;
  return now - sent >= PASSWORD_RESET_TTL_MS;
}

export function isRecoveryNext(value: string | null | undefined) {
  if (!value) return false;
  const path = value.split("?")[0] ?? value;
  return path === "/reset-password";
}

type RecoveryClient = {
  auth: {
    getUser: () => Promise<{
      data: { user: { recovery_sent_at?: string } | null };
    }>;
    signOut: () => Promise<unknown>;
  };
};

export async function rejectExpiredPasswordReset(supabase: RecoveryClient) {
  const { data } = await supabase.auth.getUser();
  if (!data.user || !isPasswordResetExpired(data.user.recovery_sent_at)) {
    return false;
  }
  await supabase.auth.signOut();
  return true;
}
