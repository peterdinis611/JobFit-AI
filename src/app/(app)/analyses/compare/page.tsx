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

export const metadata: Metadata = privatePageMetadata({
  title: "Compare openings",
  description: "Compare two saved openings side by side.",
});

export default function CompareAnalysesPage({
  searchParams,
}: {
  searchParams: Promise<{ left?: string; right?: string }>;
}) {
  return (
    <Suspense
      fallback={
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
    <div className="grid gap-6">
      <PageHeader
        title="Compare openings"
        description="Read the score, keyword, letter, and text differences between two saved comparisons."
        crumbs={[
          { href: "/analyses", label: "Analyses" },
          { label: "Compare" },
        ]}
        action={
          <Button asChild variant="outline" className="h-10">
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
      <div
        className="rounded-2xl border border-dashed border-border px-5 py-10 text-center"
        data-tour="compare-main"
      >
        <p className="font-medium">Need two openings</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Check another job opening first. Then this page can place the two results next to each other.
        </p>
        <Button asChild className="mt-5 h-10">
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
    <div className="grid gap-6">
      <div data-tour="compare-picker">
        <ComparePicker analyses={analyses} leftId={leftAnalysis.id} rightId={rightAnalysis.id} />
      </div>
      <div data-tour="compare-main">
        <CompareBoard left={leftAnalysis} right={rightAnalysis} />
      </div>
    </div>
  );
}
