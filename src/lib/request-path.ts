import { headers } from "next/headers";
import { safeAuthNext } from "@/lib/auth-email";

export async function currentRequestPath(fallback = "/dashboard") {
  const headerStore = await headers();
  return safeAuthNext(headerStore.get("x-pathname"), fallback);
}
