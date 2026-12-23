import { cache } from "react";
import { cacheLife } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { ensureProfile as ensureWorkspaceProfile } from "@/lib/workspace";

async function readUser() {
  "use cache: private";
  cacheLife("minutes");

  const supabase = await createServerSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

export const getUser = cache(readUser);

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/sign-in");
  return user;
}

export async function ensureProfile(userId: string, displayName: string) {
  await ensureWorkspaceProfile(userId, displayName);
}
