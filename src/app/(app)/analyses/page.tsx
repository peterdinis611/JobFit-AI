import * as stylex from "@stylexjs/stylex";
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
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { localizedRoute } from "@/lib/i18n/labels";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getRequestI18n();
  return privatePageMetadata({
    title: dict.nav.analysesTitle,
    description: dict.nav.analysesDescription,
  });
}

const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1.5rem",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  btnH10: {
    height: "2.5rem",
  },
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
  const { dict } = await getRequestI18n();
  const route = localizedRoute(dict, "/analyses")!;
  return (
    <div {...stylex.props(styles.stack)}>
      <PageHeader
        title={route.title}
        description={route.description}
        crumbs={route.crumbs}
        action={
          <div {...stylex.props(styles.actions)} data-tour="analyses-actions">
            <Button asChild variant="outline" xstyle={styles.btnH10}>
              <Link href="/analyses/compare" prefetch={true}>
                {dict.analyses.compareTwo}
              </Link>
            </Button>
            <Button asChild xstyle={styles.btnH10}>
              <Link href="/dashboard" prefetch={true}>
                {dict.analyses.newComparison}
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
