import { Suspense } from "react";
import { StatusLoading } from "@/components/app/status-loading";
import { StatusPage, statusMetadata } from "@/components/app/status-page";

export const metadata = statusMetadata("401");

export default function UnauthorizedStatusPage({
  searchParams,
}: PageProps<"/401">) {
  return (
    <Suspense fallback={<StatusLoading code="401" label="Checking access" />}>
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
