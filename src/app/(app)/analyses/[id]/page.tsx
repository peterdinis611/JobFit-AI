import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { privatePageMetadata } from "@/lib/seo";
import { AnalysisOverview, AnalysisTabs } from "@/components/analysis/analysis-detail";
import { AnalysisTrackingForm } from "@/components/analysis/analysis-tracking-form";
import { ClearAnalysisSourcesButton } from "@/components/analysis/clear-analysis-sources-button";
import { DeleteAnalysisButton } from "@/components/analysis/delete-analysis-button";
import { ScoreStamp } from "@/components/analysis/score-stamp";
import { CopyButton } from "@/components/analysis/copy-button";
import { DeferredPdf } from "@/components/pdf/deferred-pdf";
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
import { getAnalysisPage } from "@/server/db/queries";
import { AnalysisDetailFallback } from "@/components/app/page-fallback";
import { EveCoach } from "@/components/eve/eve-coach";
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
      <AuthenticatedAnalysisDetail params={params} />
    </Suspense>
  );
}

async function AuthenticatedAnalysisDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  return <AnalysisDetailContent params={params} />;
}

async function AnalysisDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const analysis = await getAnalysisPage(user.id, id);
  if (!analysis) notFound();
  const result = analysis.result;
  const otherId = analysis.otherId;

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
          {analysis.jobUrl ? (
            <p className="mt-2 text-sm">
              <a
                href={analysis.jobUrl}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4"
              >
                Open original posting
              </a>
            </p>
          ) : null}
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
        <div data-tour="analysis-score">
          <ScoreStamp score={analysis.score} verdict={analysis.verdict} />
        </div>
      </div>

      <div data-tour="analysis-tracking">
        <AnalysisTrackingForm
          id={analysis.id}
          status={analysis.status}
          notes={analysis.notes}
          appliedAt={analysis.appliedAt}
          followUpAt={analysis.followUpAt}
          interviewAt={analysis.interviewAt}
          deadlineAt={analysis.deadlineAt}
        />
      </div>

      <div data-tour="analysis-overview">
        <AnalysisOverview result={result} />
      </div>

      <div data-tour="analysis-tabs">
        <AnalysisTabs result={result} analysisId={analysis.id} />
      </div>

      <EveCoach
        page="analysis"
        analysisId={analysis.id}
        hasResume
        hasAnalysis
      />

      <DeferredPdf
        src={`/api/analyses/${analysis.id}/pdf`}
        title="Analysis PDF"
        openLabel="Show analysis PDF"
      />

      <div className="flex flex-wrap gap-3" data-tour="analysis-actions">
        <CopyButton text={result.coverLetter} label="Copy cover letter" />
        <CopyButton
          text={result.cvFixes.map((item, index) => `${index + 1}. ${item}`).join("\n")}
          label="Copy fixes"
        />
        {analysis.jobUrl ? (
          <Button asChild variant="outline" className="h-10">
            <a href={analysis.jobUrl} target="_blank" rel="noreferrer">
              Open original posting
            </a>
          </Button>
        ) : null}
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
        {otherId ? (
          <Button asChild variant="outline" className="h-10">
            <Link
              href={`/analyses/compare?left=${analysis.id}&right=${otherId}`}
              prefetch={true}
            >
              Compare with another opening
            </Link>
          </Button>
        ) : null}
      </div>

      <section className="rounded-2xl border border-border bg-card px-5 py-4" data-tour="analysis-data">
        <h2 className="text-base font-semibold tracking-[-0.03em]">Your analysis data</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          This opening is stored only in your workspace. Remove the saved resume and job text, or
          delete the whole analysis.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {analysis.hasSources ? (
            <ClearAnalysisSourcesButton id={analysis.id} />
          ) : (
            <p className="text-sm text-muted-foreground">Saved resume and job text are already removed.</p>
          )}
          <DeleteAnalysisButton id={analysis.id} redirectTo="/analyses" />
        </div>
      </section>
    </div>
  );
}
