import * as stylex from "@stylexjs/stylex";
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
import { color, radius } from "@/styles/tokens.stylex";

export const metadata: Metadata = privatePageMetadata({
  title: "Analysis",
  description: "Read the fit score, gaps, resume edits, and cover letter for this opening.",
});

const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1.5rem",
  },
  hero: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 1024px)": "row",
    },
    gap: "1rem",
    alignItems: {
      default: null,
      "@media (min-width: 1024px)": "flex-start",
    },
    justifyContent: {
      default: null,
      "@media (min-width: 1024px)": "space-between",
    },
  },
  crumb: {
    marginBottom: "0.75rem",
  },
  meta: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  postingWrap: {
    marginTop: "0.5rem",
    fontSize: "0.875rem",
  },
  postingLink: {
    textDecoration: "underline",
    textUnderlineOffset: 4,
  },
  headline: {
    marginTop: "0.5rem",
    fontSize: "1.875rem",
    fontWeight: 500,
    letterSpacing: "-0.04em",
  },
  summary: {
    marginTop: "0.75rem",
    maxWidth: "48rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
  meter: {
    marginTop: "1rem",
    maxWidth: "24rem",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  btnH10: {
    height: "2.5rem",
  },
  btnH10Fit: {
    height: "2.5rem",
    width: "fit-content",
  },
  data: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
  },
  dataTitle: {
    fontSize: "1rem",
    fontWeight: 600,
    letterSpacing: "-0.03em",
  },
  dataCopy: {
    marginTop: "0.25rem",
    maxWidth: "42rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  dataActions: {
    marginTop: "1rem",
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  mutedSm: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
});

export default function AnalysisDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div {...stylex.props(styles.stack)}>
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
  const crumb = stylex.props(styles.crumb);

  return (
    <div {...stylex.props(styles.stack)}>
      <div {...stylex.props(styles.hero)}>
        <div>
          <Breadcrumb className={crumb.className} style={crumb.style}>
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
          <p {...stylex.props(styles.meta)}>
            {analysis.company || "Opening"} · {analysis.jobTitle || result.roleTitle} ·{" "}
            {applicationStatusLabel(analysis.status)}
          </p>
          {analysis.jobUrl ? (
            <p {...stylex.props(styles.postingWrap)}>
              <a
                href={analysis.jobUrl}
                target="_blank"
                rel="noreferrer"
                {...stylex.props(styles.postingLink)}
              >
                Open original posting
              </a>
            </p>
          ) : null}
          <h1 {...stylex.props(styles.headline)}>{result.headline}</h1>
          <p {...stylex.props(styles.summary)}>
            {result.summary}
          </p>
          <div {...stylex.props(styles.meter)}>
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

      <div {...stylex.props(styles.actions)} data-tour="analysis-actions">
        <CopyButton text={result.coverLetter} label="Copy cover letter" />
        <CopyButton
          text={result.cvFixes.map((item, index) => `${index + 1}. ${item}`).join("\n")}
          label="Copy fixes"
        />
        {analysis.jobUrl ? (
          <Button asChild variant="outline" xstyle={styles.btnH10}>
            <a href={analysis.jobUrl} target="_blank" rel="noreferrer">
              Open original posting
            </a>
          </Button>
        ) : null}
        <Button asChild variant="outline" xstyle={styles.btnH10Fit}>
          <Link href="/dashboard" prefetch={true}>
            Compare another opening
          </Link>
        </Button>
        <Button asChild variant="outline" xstyle={styles.btnH10}>
          <a href={`/api/analyses/${analysis.id}/export`}>Export text</a>
        </Button>
        <Button asChild variant="outline" xstyle={styles.btnH10}>
          <a href={`/api/analyses/${analysis.id}/pdf`}>Open PDF</a>
        </Button>
        {otherId ? (
          <Button asChild variant="outline" xstyle={styles.btnH10}>
            <Link
              href={`/analyses/compare?left=${analysis.id}&right=${otherId}`}
              prefetch={true}
            >
              Compare with another opening
            </Link>
          </Button>
        ) : null}
      </div>

      <section {...stylex.props(styles.data)} data-tour="analysis-data">
        <h2 {...stylex.props(styles.dataTitle)}>Your analysis data</h2>
        <p {...stylex.props(styles.dataCopy)}>
          This opening is stored only in your workspace. Remove the saved resume and job text, or
          delete the whole analysis.
        </p>
        <div {...stylex.props(styles.dataActions)}>
          {analysis.hasSources ? (
            <ClearAnalysisSourcesButton id={analysis.id} />
          ) : (
            <p {...stylex.props(styles.mutedSm)}>Saved resume and job text are already removed.</p>
          )}
          <DeleteAnalysisButton id={analysis.id} redirectTo="/analyses" />
        </div>
      </section>
    </div>
  );
}
