import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { privatePageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { CompareBoard } from "@/components/analysis/compare-board";
import { ComparePicker } from "@/components/analysis/compare-picker";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { getAnalysis, listAnalyses } from "@/server/db/queries";
import { CompareFallback } from "@/components/app/page-fallback";
import { requireUser } from "@/lib/auth";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { color, radius } from "@/styles/tokens.stylex";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getRequestI18n();
  return privatePageMetadata({
    title: dict.nav.compareTitle,
    description: dict.nav.compareDescription,
  });
}

const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1.5rem",
  },
  btnH10: {
    height: "2.5rem",
  },
  empty: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "2.5rem",
    textAlign: "center",
  },
  medium: {
    fontWeight: 500,
  },
  emptyCopy: {
    marginInline: "auto",
    marginTop: "0.5rem",
    maxWidth: "28rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  emptyCta: {
    marginTop: "1.25rem",
    height: "2.5rem",
  },
});

export default function CompareAnalysesPage({
  searchParams,
}: {
  searchParams: Promise<{ left?: string; right?: string }>;
}) {
  return (
    <Suspense fallback={<ComparePageFallback />}>
      <AuthenticatedCompare searchParams={searchParams} />
    </Suspense>
  );
}

async function ComparePageFallback() {
  const { dict } = await getRequestI18n();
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

async function AuthenticatedCompare({
  searchParams,
}: {
  searchParams: Promise<{ left?: string; right?: string }>;
}) {
  await requireUser();
  const { dict } = await getRequestI18n();
  return (
    <div {...stylex.props(styles.stack)}>
      <PageHeader
        title={dict.nav.compareTitle}
        description={dict.nav.compareDescription}
        crumbs={[
          { href: "/analyses", label: dict.nav.analyses },
          { label: dict.extra.compareCrumb },
        ]}
        action={
          <Button asChild variant="outline" xstyle={styles.btnH10}>
            <Link href="/analyses" prefetch={true}>
              {dict.extra.backHistory}
            </Link>
          </Button>
        }
      />
      <Suspense fallback={<CompareFallback />}>
        <CompareContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CompareContent({
  searchParams,
}: {
  searchParams: Promise<{ left?: string; right?: string }>;
}) {
  const user = await requireUser();
  const { dict } = await getRequestI18n();
  const [{ left, right }, analyses] = await Promise.all([
    searchParams,
    listAnalyses(user.id),
  ]);

  if (analyses.length < 2) {
    return (
      <div {...stylex.props(styles.empty)} data-tour="compare-main">
        <p {...stylex.props(styles.medium)}>{dict.extra.needTwo}</p>
        <p {...stylex.props(styles.emptyCopy)}>
          {dict.extra.needTwoCopy}
        </p>
        <Button asChild xstyle={styles.emptyCta}>
          <Link href="/dashboard" prefetch={true}>
            {dict.nav.dashboardTitle}
          </Link>
        </Button>
      </div>
    );
  }

  const leftId = left && analyses.some((item) => item.id === left) ? left : analyses[0].id;
  const rightId =
    right && analyses.some((item) => item.id === right) && right !== leftId
      ? right
      : (analyses.find((item) => item.id !== leftId)?.id ?? analyses[1].id);

  const [leftAnalysis, rightAnalysis] = await Promise.all([
    getAnalysis(user.id, leftId),
    getAnalysis(user.id, rightId),
  ]);
  if (!leftAnalysis || !rightAnalysis) notFound();

  return (
    <div {...stylex.props(styles.stack)}>
      <div data-tour="compare-picker">
        <ComparePicker analyses={analyses} leftId={leftAnalysis.id} rightId={rightAnalysis.id} />
      </div>
      <div data-tour="compare-main">
        <CompareBoard left={leftAnalysis} right={rightAnalysis} />
      </div>
    </div>
  );
}
