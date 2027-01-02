import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "./keys";

export async function createServerSupabase() {
  if (!isSupabaseConfigured()) return null;

  const jar = await cookies();
  return createServerClient(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => {
            jar.set(name, value, options);
          });
        } catch {
          /* Server Component cannot always write cookies */
        }
      },
    },
  });
}
