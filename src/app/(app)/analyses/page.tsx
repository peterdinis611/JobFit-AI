import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { privatePageMetadata } from "@/lib/seo";
import { AnalysisBrowser } from "@/components/analysis/analysis-browser";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { listAnalyses } from "@/server/db/queries";
import { AnalysesFallback } from "@/components/app/page-fallback";
import { RouteShell } from "@/components/app/route-shell";
import { requireUser } from "@/lib/auth";
import { appRouteFor } from "@/lib/app-routes";

export const metadata: Metadata = privatePageMetadata({
  title: "Analyses",
  description: "Search, sort, and page through every saved opening.",
});

export default function AnalysesPage() {
  return (
    <Suspense fallback={<RouteShell href="/analyses" />}>
      <AuthenticatedAnalyses />
    </Suspense>
  );
}

async function AuthenticatedAnalyses() {
  await requireUser();
  return (
    <div className="grid gap-6">
      <PageHeader
        title={appRouteFor("/analyses")!.title}
        description={appRouteFor("/analyses")!.description}
        crumbs={[...appRouteFor("/analyses")!.crumbs]}
        action={
          <div className="flex flex-wrap gap-2" data-tour="analyses-actions">
            <Button asChild variant="outline" className="h-10">
              <Link href="/analyses/compare" prefetch={true}>
                Compare two
              </Link>
            </Button>
            <Button asChild className="h-10">
              <Link href="/dashboard" prefetch={true}>
                New comparison
              </Link>
            </Button>
          </div>
        }
      />
      <Suspense fallback={<AnalysesFallback />}>
        <AnalysesContent />
      </Suspense>
    </div>
  );
}

async function AnalysesContent() {
  const user = await requireUser();
  const analyses = await listAnalyses(user.id);
  return <AnalysisBrowser items={analyses} />;
}
