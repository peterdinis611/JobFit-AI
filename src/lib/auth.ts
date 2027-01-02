import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { signInHref } from "@/lib/auth-email";
import { currentRequestPath } from "@/lib/request-path";
import { normalizeDisplayName, normalizeEmail } from "@/lib/normalize";
import { isRecordId } from "@/lib/record-id";
import { SESSION_EMAIL_HEADER, SESSION_USER_HEADER } from "@/lib/session-headers";
import { createServerSupabase } from "@/lib/supabase/server";
import { ensureProfile as ensureWorkspaceProfile } from "@/lib/workspace";

export type SessionUser = {
  id: string;
  email?: string;
};

async function readUser(): Promise<SessionUser | null> {
  const headerStore = await headers();
  const headerId = headerStore.get(SESSION_USER_HEADER);
  if (headerId && isRecordId(headerId)) {
    const email = headerStore.get(SESSION_EMAIL_HEADER);
    return {
      id: headerId,
      email: email ? normalizeEmail(email) : undefined,
    };
  }

  const supabase = await createServerSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getClaims();
  const id = data?.claims.sub;
  if (error || !id) return null;
  const email = data.claims.email;
  return {
    id,
    email: typeof email === "string" ? normalizeEmail(email) : undefined,
  };
}

export const getUser = cache(readUser);

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect(signInHref(await currentRequestPath()));
  return user;
}

export async function ensureProfile(userId: string, displayName: string) {
  await ensureWorkspaceProfile(userId, normalizeDisplayName(displayName) || "You");
}
