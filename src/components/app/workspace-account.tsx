import { WorkspaceAccountFallback } from "@/components/app/workspace-account-fallback";
import { getDisplayName } from "@/server/db/queries";

export { WorkspaceAccountFallback };

export async function WorkspaceAccount({
  userId,
  fallback,
}: {
  userId: string;
  fallback: string;
}) {
  const name = (await getDisplayName(userId)) || fallback;
  return <WorkspaceAccountFallback name={name} />;
}
