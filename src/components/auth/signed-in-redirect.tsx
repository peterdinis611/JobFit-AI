import { redirect } from "next/navigation";
import { safeAuthNext } from "@/lib/auth-email";
import { getUser } from "@/lib/auth";
import { postAuthPath } from "@/lib/post-auth";

export async function SignedInRedirect({
  nextPath,
}: {
  nextPath?: string | null;
}) {
  const user = await getUser();
  if (!user) return null;
  const fallback = await postAuthPath(user.id);
  redirect(safeAuthNext(nextPath, fallback));
}
