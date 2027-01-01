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
import { color, radius } from "@/styles/tokens.stylex";

export const metadata: Metadata = privatePageMetadata({
  title: "Compare openings",
  description: "Compare two saved openings side by side.",
});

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
    <Suspense
      fallback={
        <div {...stylex.props(styles.stack)}>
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
      }
    >
      <AuthenticatedCompare searchParams={searchParams} />
    </Suspense>
  );
}

async function AuthenticatedCompare({
  searchParams,
}: {
  searchParams: Promise<{ left?: string; right?: string }>;
}) {
  await requireUser();
  return (
    <div {...stylex.props(styles.stack)}>
      <PageHeader
        title="Compare openings"
        description="Read the score, keyword, letter, and text differences between two saved comparisons."
        crumbs={[
          { href: "/analyses", label: "Analyses" },
          { label: "Compare" },
        ]}
        action={
          <Button asChild variant="outline" xstyle={styles.btnH10}>
            <Link href="/analyses" prefetch={true}>
              Back to history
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
  const [{ left, right }, analyses] = await Promise.all([
    searchParams,
    listAnalyses(user.id),
  ]);

  if (analyses.length < 2) {
    return (
      <div {...stylex.props(styles.empty)} data-tour="compare-main">
        <p {...stylex.props(styles.medium)}>Need two openings</p>
        <p {...stylex.props(styles.emptyCopy)}>
          Check another job opening first. Then this page can place the two results next to each other.
        </p>
        <Button asChild xstyle={styles.emptyCta}>
          <Link href="/dashboard" prefetch={true}>
            Check an opening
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
