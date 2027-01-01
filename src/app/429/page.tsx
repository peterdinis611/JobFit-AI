import { Suspense } from "react";
import { StatusLoading } from "@/components/app/status-loading";
import { StatusPage, generateStatusMetadata } from "@/components/app/status-page";
import { clampRetryAfter } from "@/lib/rate-limit-copy";

export function generateMetadata() {
  return generateStatusMetadata("429");
}

export default function TooManyRequestsPage({
  searchParams,
}: PageProps<"/429">) {
  return (
    <Suspense fallback={<StatusLoading code="429" />}>
      <TooManyRequests searchParams={searchParams} />
    </Suspense>
  );
}

async function TooManyRequests({
  searchParams,
}: Pick<PageProps<"/429">, "searchParams">) {
  const params = await searchParams;
  const nextPath = typeof params.next === "string" ? params.next : undefined;
  const waitSeconds = clampRetryAfter(typeof params.wait === "string" ? params.wait : undefined);
  return <StatusPage code="429" nextPath={nextPath} waitSeconds={waitSeconds} />;
}
