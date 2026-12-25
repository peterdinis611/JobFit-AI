import { Suspense } from "react";
import { StatusPage, statusMetadata } from "@/components/app/status-page";
import { PreloadScreen } from "@/components/app/preload-status";

export const metadata = statusMetadata("401");

export default function UnauthorizedStatusPage({
  searchParams,
}: PageProps<"/401">) {
  return (
    <Suspense fallback={<PreloadScreen label="Opening sign-in status" />}>
      <UnauthorizedStatus searchParams={searchParams} />
    </Suspense>
  );
}

async function UnauthorizedStatus({
  searchParams,
}: Pick<PageProps<"/401">, "searchParams">) {
  const params = await searchParams;
  const nextPath = typeof params.next === "string" ? params.next : undefined;
  return <StatusPage code="401" nextPath={nextPath} />;
}
