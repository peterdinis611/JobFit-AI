import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { postAuthPath } from "@/lib/post-auth";

export async function SignedInRedirect() {
  const user = await getUser();
  if (user) redirect(await postAuthPath(user.id));
  return null;
}
