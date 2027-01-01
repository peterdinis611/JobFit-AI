import Link from "next/link";
import { PageHeader } from "@/components/app/page-header";
import {
  AnalysesFallback,
  AnalysisDetailFallback,
  CompareFallback,
  DashboardFallback,
  ResumeFallback,
  PipelineFallback,
  SettingsFallback,
} from "@/components/app/page-fallback";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { appRouteFor, type AppNavHref } from "@/lib/app-routes";

export function RouteShell({ href }: { href: AppNavHref | string }) {
  if (href === "/analyses/compare") {
    return (
      <div className="grid gap-6">
        <PageHeader
          title="Compare openings"
          description="Read the score, keyword, letter, and text differences between two saved comparisons."
          crumbs={[
            { href: "/analyses", label: "Analyses" },
            { label: "Compare" },
          ]}
        />
        <CompareFallback />
      </div>
    );
  }

  if (href.startsWith("/analyses/")) {
    return (
      <div className="grid gap-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/analyses" prefetch={true}>
                  Analyses
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Opening</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <AnalysisDetailFallback />
      </div>
    );
  }

  const route = appRouteFor(href);
  if (!route) return null;

  return (
    <div className="grid gap-6">
      <PageHeader
        title={route.title}
        description={route.description}
        crumbs={[...route.crumbs]}
        action={<RouteAction href={route.href} />}
      />
      <RouteFallback href={route.href} />
    </div>
  );
}

function RouteAction({ href }: { href: AppNavHref }) {
  if (href === "/dashboard") {
    return (
      <Button asChild variant="outline" className="h-10">
        <Link href="/analyses" prefetch={true}>
          Analysis history
        </Link>
      </Button>
    );
  }

  if (href === "/resume") {
    return (
      <Button asChild variant="outline" className="h-10">
        <Link href="/dashboard" prefetch={true}>
          Check an opening
        </Link>
      </Button>
    );
  }

  if (href === "/analyses") {
    return (
      <div className="flex flex-wrap gap-2">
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
    );
  }

  if (href === "/pipeline") {
    return (
      <Button asChild className="h-10">
        <Link href="/dashboard" prefetch={true}>
          New comparison
        </Link>
      </Button>
    );
  }

  return null;
}

function RouteFallback({ href }: { href: AppNavHref }) {
  if (href === "/dashboard") return <DashboardFallback />;
  if (href === "/pipeline") return <PipelineFallback />;
  if (href === "/resume") return <ResumeFallback />;
  if (href === "/analyses") return <AnalysesFallback />;
  return <SettingsFallback />;
}
