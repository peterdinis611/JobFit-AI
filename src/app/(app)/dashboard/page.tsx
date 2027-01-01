import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { privatePageMetadata } from "@/lib/seo";
import { RecentAnalysesTable } from "@/components/analysis/recent-analyses-table";
import { WeekQueueList } from "@/components/pipeline/week-queue-list";
import { weekQueue } from "@/lib/week-queue";
import { MatchForm } from "@/components/forms/match-form";
import { PageHeader } from "@/components/app/page-header";
import { PdfDropScope } from "@/components/forms/pdf-drop-scope";
import { ResumeForm } from "@/components/forms/resume-form";
import { DashboardResumeReplace } from "@/components/resume/dashboard-resume-replace";
import { DeleteResumeButton } from "@/components/resume/delete-resume-button";
import { EmbeddedPdf } from "@/components/pdf/embedded-pdf";
import { StatCard } from "@/components/app/stat-card";
import { Button } from "@/components/ui/button";
import { ScoreMeter } from "@/components/analysis/score-meter";
import { VerdictBadge } from "@/components/analysis/verdict-badge";
import { getDashboardProfile, listAnalyses } from "@/server/db/queries";
import { dashboardStatsFrom } from "@/lib/workspace";
import { requireUser } from "@/lib/auth";
import { DashboardFallback } from "@/components/app/page-fallback";
import { RouteShell } from "@/components/app/route-shell";
import { appRouteFor } from "@/lib/app-routes";
import { EveCoach } from "@/components/eve/eve-coach";

export const metadata: Metadata = privatePageMetadata({
  title: "Dashboard",
  description: "Import a job opening or paste the job text, then read whether this resume fits.",
});

export default function DashboardPage() {
  return (
    <Suspense fallback={<RouteShell href="/dashboard" />}>
      <AuthenticatedDashboard />
    </Suspense>
  );
}

async function AuthenticatedDashboard() {
  await requireUser();
  return (
    <PdfDropScope hint="Drop a PDF to save or replace your resume">
      <div className="grid gap-6">
        <PageHeader
          title={appRouteFor("/dashboard")!.title}
          description={appRouteFor("/dashboard")!.description}
          crumbs={[...appRouteFor("/dashboard")!.crumbs]}
          action={
            <Button asChild variant="outline" className="h-10" data-tour="history">
              <Link href="/analyses" prefetch={true}>
                Analysis history
              </Link>
            </Button>
          }
        />
        <Suspense fallback={<DashboardFallback />}>
          <DashboardContent />
        </Suspense>
      </div>
    </PdfDropScope>
  );
}

async function DashboardContent() {
  const user = await requireUser();
  const [profile, analyses] = await Promise.all([
    getDashboardProfile(user.id),
    listAnalyses(user.id),
  ]);
  const stats = dashboardStatsFrom(profile, analyses);
  const resume = profile.resume;
  const hasResume = Boolean(resume?.hasText);
  const recent = analyses.slice(0, 6);
  const week = weekQueue(analyses).slice(0, 5);
  const fitCount = analyses.filter((item) => item.verdict === "fit").length;

  return (
    <div className="grid gap-6">
      {!hasResume ? (
        <div className="rounded-2xl border border-dashed border-primary/35 bg-primary/[0.04] px-5 py-4">
          <p className="font-medium text-foreground">Save a resume to start</p>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Save a PDF or paste the resume on the right, and paste the opening on the left. Both can happen on this page.
          </p>
        </div>
      ) : null}

      <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 xl:grid-cols-4" data-tour="stats">
        <StatCard
          label="Resume"
          value={stats.resumeName ?? "Not saved yet"}
          href="/resume"
        />
        <StatCard
          label="Analyses"
          value={String(stats.analysisCount)}
          href="/analyses"
        />
        <StatCard
          label="Average score"
          value={stats.averageScore === null ? "—" : String(stats.averageScore)}
        />
        <StatCard
          label="Fits"
          value={analyses.length ? `${fitCount} / ${analyses.length}` : "—"}
          href="/analyses"
        />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
        <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card" data-tour="job">
          <header className="border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold tracking-[-0.03em]">Job opening</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {hasResume
                ? "Import a job link or paste the requirements. The result says whether the resume fits."
                : "Paste or import the opening now. Save a PDF or pasted resume beside this form, then check the fit."}
            </p>
          </header>
          <div className="p-5">
            <MatchForm
              hasResume={hasResume}
              resumes={profile.resumes}
              activeResumeId={resume?.id}
            />
          </div>
        </article>

        <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card" data-tour="resume">
          <header className="border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold tracking-[-0.03em]">Your resume</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {hasResume
                ? `${resume?.label} · ${resume?.filename}`
                : "Drop a PDF or paste the resume text to start."}
            </p>
          </header>
          <div className="p-5">
            {hasResume && resume?.hasFile ? (
              <div className="grid gap-4">
                <EmbeddedPdf
                  src={`/api/resumes/${resume.id}/pdf`}
                  title="Resume PDF"
                  height={420}
                />
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" className="h-10 w-fit">
                    <Link href="/resume" prefetch={true}>
                      Open resume
                    </Link>
                  </Button>
                  {stats.latest ? (
                    <Button asChild variant="outline" className="h-10 w-fit">
                      <Link href={`/analyses/${stats.latest.id}`} prefetch={true}>
                        Latest result
                      </Link>
                    </Button>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  <DashboardResumeReplace filename={resume.filename} resumeId={resume.id} />
                  <DeleteResumeButton resumeId={resume.id} />
                </div>
              </div>
            ) : hasResume ? (
              <div className="grid gap-4">
                <p className="text-sm text-muted-foreground">
                  This resume is not an uploaded PDF yet. Upload the PDF to keep the original file.
                </p>
                <ResumeForm filename={resume?.filename} resumeId={resume?.id} />
                {resume?.id ? <DeleteResumeButton resumeId={resume.id} /> : null}
              </div>
            ) : (
              <ResumeForm />
            )}
          </div>
        </article>
      </div>

      {week.length ? (
        <section className="pipeline-week-panel" data-tour="this-week">
          <header className="flex items-end justify-between gap-3">
            <div>
              <p>This week</p>
              <h2>What still needs a send or a follow-up</h2>
            </div>
            <Link href="/pipeline" prefetch={true} className="text-sm text-primary underline-offset-4 hover:underline">
              Open pipeline
            </Link>
          </header>
          <WeekQueueList items={week} />
        </section>
      ) : null}

      {stats.latest ? (
        <article
          className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 md:flex-row md:items-end md:justify-between"
          data-tour="latest"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm text-muted-foreground">Latest opening</p>
              <VerdictBadge verdict={stats.latest.verdict} />
            </div>
            <h2 className="mt-2 text-2xl tracking-[-0.04em]">
              {stats.latest.jobTitle || "Latest opening"}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{stats.latest.headline}</p>
            {stats.latest.company ? (
              <p className="mt-2 text-sm text-muted-foreground">{stats.latest.company}</p>
            ) : null}
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <div className="grid min-w-40 gap-2">
              <p
                className={`num text-5xl tracking-[-0.05em] ${
                  stats.latest.verdict === "fit"
                    ? "text-[var(--fit)]"
                    : stats.latest.verdict === "partial"
                      ? "text-[var(--partial)]"
                      : "text-destructive"
                }`}
              >
                {stats.latest.score}
              </p>
              <ScoreMeter
                score={stats.latest.score}
                showValue={false}
                label={`Latest score ${stats.latest.score}`}
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild className="h-10">
                <Link href={`/analyses/${stats.latest.id}`} prefetch={true}>
                  Open result
                </Link>
              </Button>
              {recent.length > 1 ? (
                <Button asChild variant="outline" className="h-10">
                  <Link href="/analyses" prefetch={true}>
                    See all {analyses.length}
                  </Link>
                </Button>
              ) : null}
            </div>
          </div>
        </article>
      ) : (
        <div className="rounded-2xl border border-dashed border-border px-5 py-6" data-tour="latest">
          <p className="font-medium">No analysis yet</p>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            After the first comparison, the latest fit appears here and you can open it.
          </p>
        </div>
      )}

      <EveCoach
        page="dashboard"
        analysisId={stats.latest?.id}
        hasResume={hasResume}
        hasAnalysis={Boolean(stats.latest)}
      />

      {recent.length > 0 ? (
        <section className="overflow-hidden rounded-2xl border border-border bg-card">
          <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold tracking-[-0.03em]">Recent openings</h2>
            <Link
              href="/analyses"
              prefetch={true}
              className="text-sm text-primary underline-offset-4 hover:underline"
            >
              View all
            </Link>
          </header>
          <div className="px-2 py-1">
            <RecentAnalysesTable items={recent} />
          </div>
        </section>
      ) : null}
    </div>
  );
}
