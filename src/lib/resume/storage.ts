import { assertSafeUserId } from "@/lib/pdf-file";
import { isRecordId } from "@/lib/record-id";
import { RESUME_ERRORS } from "@/lib/resume/errors";
import { createServerSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/keys";

export const RESUME_BUCKET = process.env.SUPABASE_RESUME_BUCKET || "jobfitaibucket";

export function resumeObjectPath(userId: string, resumeId: string) {
  assertSafeUserId(userId);
  if (!isRecordId(resumeId)) {
    throw new Error("That resume is no longer available.");
  }
  return `${userId}/${resumeId}.pdf`;
}

export function isResumeStorageConfigured() {
  return isSupabaseConfigured();
}

async function storageClient() {
  const supabase = await createServerSupabase();
  if (!supabase) throw new Error("Supabase storage is not connected yet.");
  return supabase;
}

export async function uploadResumePdf(userId: string, resumeId: string, bytes: Uint8Array) {
  const supabase = await storageClient();
  const path = resumeObjectPath(userId, resumeId);
  const { error } = await supabase.storage.from(RESUME_BUCKET).upload(path, bytes, {
    contentType: "application/pdf",
    upsert: true,
    cacheControl: "private, max-age=0",
  });
  if (error) throw new Error(RESUME_ERRORS.storage);
}

export async function downloadResumePdf(userId: string, resumeId: string) {
  const supabase = await storageClient();
  const path = resumeObjectPath(userId, resumeId);
  const { data, error } = await supabase.storage.from(RESUME_BUCKET).download(path);
  if (error || !data) return null;
  return new Uint8Array(await data.arrayBuffer());
}

export async function deleteResumePdf(userId: string, resumeId: string) {
  if (!isResumeStorageConfigured()) return;
  const supabase = await createServerSupabase();
  if (!supabase) return;
  const path = resumeObjectPath(userId, resumeId);
  await supabase.storage.from(RESUME_BUCKET).remove([path]);
}

export async function deleteUserResumeFiles(userId: string) {
  if (!isResumeStorageConfigured()) return;
  assertSafeUserId(userId);
  const supabase = await createServerSupabase();
  if (!supabase) return;
  const { data, error } = await supabase.storage.from(RESUME_BUCKET).list(userId, {
    limit: 100,
  });
  if (error || !data?.length) return;
  const paths = data
    .filter((item) => item.name && !item.name.includes("/"))
    .map((item) => `${userId}/${item.name}`);
  if (paths.length) await supabase.storage.from(RESUME_BUCKET).remove(paths);
}
