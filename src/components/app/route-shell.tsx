import Link from "next/link";
import { PageHeader } from "@/components/app/page-header";
import {
  AnalysesFallback,
  DashboardFallback,
  ResumeFallback,
  SettingsFallback,
} from "@/components/app/page-fallback";
import { Button } from "@/components/ui/button";
import { appRouteFor, type AppNavHref } from "@/lib/app-routes";

export function RouteShell({ href }: { href: AppNavHref | string }) {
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

  return null;
}

function RouteFallback({ href }: { href: AppNavHref }) {
  if (href === "/dashboard") return <DashboardFallback />;
  if (href === "/resume") return <ResumeFallback />;
  if (href === "/analyses") return <AnalysesFallback />;
  return <SettingsFallback />;
}
