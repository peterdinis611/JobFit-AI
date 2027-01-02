import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { signInReturnPath } from "@/lib/post-auth";

export async function SignedInRedirect({
  nextPath,
}: {
  nextPath?: string | null;
}) {
  const user = await getUser();
  if (!user) return null;
  redirect(signInReturnPath(nextPath));
}
