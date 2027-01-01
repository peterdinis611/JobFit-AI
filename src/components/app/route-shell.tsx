"use client";

import Link from "next/link";
import * as stylex from "@stylexjs/stylex";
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
import { localizedRoute } from "@/lib/i18n/labels";
import { useI18n } from "@/lib/i18n/provider";

const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1.5rem",
  },
  action: {
    height: "2.5rem",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
});

export function RouteShell({ href }: { href: AppNavHref | string }) {
  const { dict } = useI18n();

  if (href === "/analyses/compare") {
    return (
      <div {...stylex.props(styles.stack)}>
        <PageHeader
          title={dict.nav.compareTitle}
          description={dict.nav.compareDescription}
          crumbs={[
            { href: "/analyses", label: dict.nav.analyses },
            { label: dict.extra.compareCrumb },
          ]}
        />
        <CompareFallback />
      </div>
    );
  }

  if (href.startsWith("/analyses/")) {
    return (
      <div {...stylex.props(styles.stack)}>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/analyses" prefetch={true}>
                  {dict.nav.analyses}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{dict.analyses.opening}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <AnalysisDetailFallback />
      </div>
    );
  }

  const route = localizedRoute(dict, href);
  const fallbackRoute = appRouteFor(href);
  if (!route || !fallbackRoute) return null;

  return (
    <div {...stylex.props(styles.stack)}>
      <PageHeader
        title={route.title}
        description={route.description}
        crumbs={route.crumbs}
        action={<RouteAction href={fallbackRoute.href} />}
      />
      <RouteFallback href={fallbackRoute.href} />
    </div>
  );
}

function RouteAction({ href }: { href: AppNavHref }) {
  const { dict } = useI18n();

  if (href === "/dashboard") {
    return (
      <Button asChild variant="outline" xstyle={styles.action}>
        <Link href="/analyses" prefetch={true}>
          {dict.dashboard.history}
        </Link>
      </Button>
    );
  }

  if (href === "/resume") {
    return (
      <Button asChild variant="outline" xstyle={styles.action}>
        <Link href="/dashboard" prefetch={true}>
          {dict.nav.dashboardTitle}
        </Link>
      </Button>
    );
  }

  if (href === "/analyses") {
    return (
      <div {...stylex.props(styles.actions)}>
        <Button asChild variant="outline" xstyle={styles.action}>
          <Link href="/analyses/compare" prefetch={true}>
            {dict.analyses.compareTwo}
          </Link>
        </Button>
        <Button asChild xstyle={styles.action}>
          <Link href="/dashboard" prefetch={true}>
            {dict.analyses.newComparison}
          </Link>
        </Button>
      </div>
    );
  }

  if (href === "/pipeline") {
    return (
      <Button asChild xstyle={styles.action}>
        <Link href="/dashboard" prefetch={true}>
          {dict.pipeline.newComparison}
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
