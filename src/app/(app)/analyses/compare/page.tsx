import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/app/page-header";
import { ScoreStamp } from "@/components/analysis/score-stamp";
import { Button } from "@/components/ui/button";
import { applicationStatusLabel } from "@/lib/application-status";
import { getAnalysis, listAnalyses } from "@/server/db/queries";
import { PageFallback } from "@/components/app/page-fallback";
import { requireUser } from "@/lib/auth";
import { verdictLabel } from "@/lib/match/score";

export default function CompareAnalysesPage({
  searchParams,
}: {
  searchParams: Promise<{ left?: string; right?: string }>;
}) {
  return (
    <div className="grid gap-6">
      <PageHeader
        title="Compare openings"
        description="Read two saved comparisons side by side."
        action={
          <Button asChild variant="outline" className="h-10">
            <Link href="/analyses" prefetch={true}>
              Back to history
            </Link>
          </Button>
        }
      />
      <Suspense fallback={<PageFallback />}>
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
      <div className="rounded-2xl border border-dashed border-border px-5 py-10 text-center">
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
      <form method="get" className="grid gap-3 rounded-2xl border border-border bg-card p-5 md:grid-cols-[1fr_1fr_auto]">
        <label className="grid gap-2 text-sm">
          Left opening
          <select
            name="left"
            defaultValue={leftAnalysis.id}
            className="h-11 rounded-xl border border-input bg-card px-3 text-sm dark:bg-input/30"
          >
            {analyses.map((item) => (
              <option key={item.id} value={item.id}>
                {item.jobTitle || "Job opening"}
                {item.company ? ` · ${item.company}` : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-sm">
          Right opening
          <select
            name="right"
            defaultValue={rightAnalysis.id}
            className="h-11 rounded-xl border border-input bg-card px-3 text-sm dark:bg-input/30"
          >
            {analyses.map((item) => (
              <option key={item.id} value={item.id}>
                {item.jobTitle || "Job opening"}
                {item.company ? ` · ${item.company}` : ""}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end">
          <Button type="submit" className="h-11">
            Compare
          </Button>
        </div>
      </form>
      <div className="grid gap-4 xl:grid-cols-2">
        {[leftAnalysis, rightAnalysis].map((analysis) => (
          <article key={analysis.id} className="grid gap-4 rounded-2xl border border-border bg-card p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">
                  {analysis.company || "Opening"} · {applicationStatusLabel(analysis.status)}
                </p>
                <h2 className="mt-2 text-2xl tracking-[-0.04em]">
                  {analysis.jobTitle || analysis.result.roleTitle}
                </h2>
              </div>
              <ScoreStamp score={analysis.score} verdict={analysis.verdict} />
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">{analysis.result.headline}</p>
            <p className="text-sm">
              {analysis.score} · {verdictLabel(analysis.verdict)}
            </p>
            <div>
              <p className="text-sm font-medium">Missing</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {analysis.result.keywordsMissing.slice(0, 6).join(", ") || "None listed"}
              </p>
            </div>
            <Button asChild variant="outline" className="h-10 w-fit">
              <Link href={`/analyses/${analysis.id}`} prefetch={true}>
                Open result
              </Link>
            </Button>
          </article>
        ))}
      </div>
    </div>
  );
}
