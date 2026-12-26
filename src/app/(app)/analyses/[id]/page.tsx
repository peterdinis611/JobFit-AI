import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { privatePageMetadata } from "@/lib/seo";
import { AnalysisOverview, AnalysisTabs } from "@/components/analysis/analysis-detail";
import { AnalysisTrackingForm } from "@/components/analysis/analysis-tracking-form";
import { DeleteAnalysisButton } from "@/components/analysis/delete-analysis-button";
import { ScoreStamp } from "@/components/analysis/score-stamp";
import { EmbeddedPdf } from "@/components/pdf/embedded-pdf";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { ScoreMeter } from "@/components/analysis/score-meter";
import { applicationStatusLabel } from "@/lib/application-status";
import { getAnalysis, listAnalyses } from "@/server/db/queries";
import { AnalysisDetailFallback } from "@/components/app/page-fallback";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = privatePageMetadata({
  title: "Analysis",
  description: "Read the fit score, gaps, resume edits, and cover letter for this opening.",
});

export default function AnalysisDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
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
      }
    >
      <AnalysisDetailContent params={params} />
    </Suspense>
  );
}

async function AnalysisDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const [analysis, analyses] = await Promise.all([
    getAnalysis(user.id, id),
    listAnalyses(user.id),
  ]);
  if (!analysis) notFound();
  const result = analysis.result;
  const other = analyses.find((item) => item.id !== analysis.id);

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Breadcrumb className="mb-3">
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
                <BreadcrumbPage>{analysis.jobTitle || result.roleTitle || "Opening"}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <p className="text-sm text-muted-foreground">
            {analysis.company || "Opening"} · {analysis.jobTitle || result.roleTitle} ·{" "}
            {applicationStatusLabel(analysis.status)}
          </p>
          <h1 className="mt-2 text-3xl font-medium tracking-[-0.04em]">{result.headline}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {result.summary}
          </p>
          <div className="mt-4 max-w-sm">
            <ScoreMeter
              score={analysis.score}
              showValue={false}
              label={`Score ${analysis.score}`}
            />
          </div>
        </div>
        <ScoreStamp score={analysis.score} verdict={analysis.verdict} />
      </div>

      <AnalysisTrackingForm
        id={analysis.id}
        status={analysis.status}
        notes={analysis.notes}
        appliedAt={analysis.appliedAt}
      />

      <AnalysisOverview result={result} />

      <AnalysisTabs result={result} analysisId={analysis.id} />

      <EmbeddedPdf src={`/api/analyses/${analysis.id}/pdf`} title="Analysis PDF" />

      <div className="flex flex-wrap gap-3">
        <Button asChild variant="outline" className="h-10 w-fit">
          <Link href="/dashboard" prefetch={true}>
            Compare another opening
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-10">
          <a href={`/api/analyses/${analysis.id}/export`}>Export text</a>
        </Button>
        <Button asChild variant="outline" className="h-10">
          <a href={`/api/analyses/${analysis.id}/pdf`}>Open PDF</a>
        </Button>
        {other ? (
          <Button asChild variant="outline" className="h-10">
            <Link
              href={`/analyses/compare?left=${analysis.id}&right=${other.id}`}
              prefetch={true}
            >
              Compare with another opening
            </Link>
          </Button>
        ) : null}
        <DeleteAnalysisButton id={analysis.id} redirectTo="/analyses" />
      </div>
    </div>
  );
}
