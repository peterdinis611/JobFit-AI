import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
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
import { parseJobSearchProfile } from "@/lib/onboarding/profile";
import { requireUser } from "@/lib/auth";
import { DashboardFallback } from "@/components/app/page-fallback";
import { RouteShell } from "@/components/app/route-shell";
import { fill } from "@/lib/i18n/config";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { localizedRoute } from "@/lib/i18n/labels";
import { EveCoach } from "@/components/eve/eve-coach";
import { sx } from "@/lib/sx";
import { styles } from "@/styles/app/(app)/dashboard/page.stylex";
import { styles as pipelineStyles } from "@/styles/components/pipeline/pipeline.stylex";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getRequestI18n();
  return privatePageMetadata({
    title: dict.nav.dashboardTitle,
    description: dict.nav.dashboardDescription,
  });
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<RouteShell href="/dashboard" />}>
      <AuthenticatedDashboard />
    </Suspense>
  );
}

async function AuthenticatedDashboard() {
  await requireUser();
  const { dict } = await getRequestI18n();
  const route = localizedRoute(dict, "/dashboard")!;
  return (
    <PdfDropScope hint={dict.dashboard.dropHint}>
      <div {...stylex.props(styles.stack)}>
        <PageHeader
          title={route.title}
          description={route.description}
          crumbs={route.crumbs}
          action={
            <Button asChild variant="outline" xstyle={styles.btnH10} data-tour="history">
              <Link href="/analyses" prefetch={true}>
                {dict.dashboard.history}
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
  const { dict } = await getRequestI18n();
  const [profile, analyses] = await Promise.all([
    getDashboardProfile(user.id),
    listAnalyses(user.id),
  ]);
  await io();
  const now = new Date();
  const stats = dashboardStatsFrom(profile, analyses);
  const resume = profile.resume;
  const hasResume = Boolean(resume?.hasText);
  const recent = analyses.slice(0, 6);
  const week = weekQueue(analyses, now).slice(0, 5);
  const fitCount = analyses.filter((item) => item.verdict === "fit").length;
  const searchProfile = parseJobSearchProfile(profile.onboarding);
  const searchSummary = [
    searchProfile.targetRoles
      .slice(0, 2)
      .map((role) => dict.onboarding.roleNames[role as keyof typeof dict.onboarding.roleNames] ?? role)
      .join(", "),
    searchProfile.workModes.map((mode) => dict.onboarding.workModes[mode]).join(" / "),
    searchProfile.preferredLocations[0] || searchProfile.location,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div {...stylex.props(styles.stack)}>
      <section aria-labelledby="dashboard-search-brief" {...stylex.props(styles.resumeCallout)}>
        <h2 id="dashboard-search-brief" {...stylex.props(styles.mediumFg)}>
          {searchSummary ? `${dict.dashboard.searchBrief}: ${searchSummary}` : dict.dashboard.searchEmpty}
        </h2>
        <p {...stylex.props(styles.calloutCopy)}>
          <Link href="/settings" prefetch={true}>
            {dict.dashboard.editSearch}
          </Link>
        </p>
      </section>
      {!hasResume ? (
        <section aria-labelledby="dashboard-save-start" {...stylex.props(styles.resumeCallout)}>
          <h2 id="dashboard-save-start" {...stylex.props(styles.mediumFg)}>{dict.dashboard.saveToStart}</h2>
          <p {...stylex.props(styles.calloutCopy)}>{dict.dashboard.saveToStartCopy}</p>
        </section>
      ) : null}

      <div {...stylex.props(styles.stats)} data-tour="stats">
        <StatCard
          label={dict.nav.resume}
          value={stats.resumeName ?? dict.dashboard.notSaved}
          href="/resume"
        />
        <StatCard
          label={dict.nav.analyses}
          value={String(stats.analysisCount)}
          href="/analyses"
        />
        <StatCard
          label={dict.dashboard.average}
          value={stats.averageScore === null ? "—" : String(stats.averageScore)}
        />
        <StatCard
          label={dict.dashboard.fits}
          value={analyses.length ? `${fitCount} / ${analyses.length}` : "—"}
          href="/analyses"
        />
      </div>

      <div {...stylex.props(styles.split)}>
        <article {...stylex.props(styles.article)} data-tour="job">
          <header {...stylex.props(styles.articleHead)}>
            <h2 {...stylex.props(styles.sectionTitle)}>{dict.dashboard.jobOpening}</h2>
            <p {...stylex.props(styles.sectionCopy)}>
              {hasResume ? dict.dashboard.jobReady : dict.dashboard.jobNeedResume}
            </p>
          </header>
          <div {...stylex.props(styles.pad5)}>
            <MatchForm
              hasResume={hasResume}
              resumes={profile.resumes}
              activeResumeId={resume?.id}
            />
          </div>
        </article>

        <article {...stylex.props(styles.article)} data-tour="resume">
          <header {...stylex.props(styles.articleHead)}>
            <h2 {...stylex.props(styles.sectionTitle)}>{dict.dashboard.yourResume}</h2>
            <p {...stylex.props(styles.sectionCopy)}>
              {hasResume ? `${resume?.label} · ${resume?.filename}` : dict.dashboard.dropOrPaste}
            </p>
          </header>
          <div {...stylex.props(styles.pad5)}>
            {hasResume && resume?.hasFile ? (
              <div {...stylex.props(styles.innerStack)}>
                <EmbeddedPdf
                  src={`/api/resumes/${resume.id}/pdf`}
                  title={dict.dashboard.resumePdf}
                  height={420}
                  defer
                />
                <div {...stylex.props(styles.wrapGap2)}>
                  <Button asChild variant="outline" xstyle={styles.btnH10Fit}>
                    <Link href="/resume" prefetch={true}>
                      {dict.dashboard.openResume}
                    </Link>
                  </Button>
                  {stats.latest ? (
                    <Button asChild variant="outline" xstyle={styles.btnH10Fit}>
                      <Link href={`/analyses/${stats.latest.id}`} prefetch={true}>
                        {dict.dashboard.latestResult}
                      </Link>
                    </Button>
                  ) : null}
                </div>
                <div {...stylex.props(styles.wrapGap2)}>
                  <DashboardResumeReplace filename={resume.filename} resumeId={resume.id} />
                  <DeleteResumeButton resumeId={resume.id} />
                </div>
              </div>
            ) : hasResume ? (
              <div {...stylex.props(styles.innerStack)}>
                <p {...stylex.props(styles.mutedSm)}>
                  {dict.dashboard.notPdf}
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
        <section aria-labelledby="dashboard-week-title" data-tour="this-week" {...stylex.props(pipelineStyles.weekPanel)}>
          <header {...stylex.props(pipelineStyles.weekHead, styles.weekHead)}>
            <div>
              <p {...stylex.props(pipelineStyles.weekKicker)}>{dict.dashboard.thisWeek}</p>
              <h2 id="dashboard-week-title" {...stylex.props(pipelineStyles.weekTitle)}>{dict.dashboard.weekTitle}</h2>
            </div>
            <Link href="/pipeline" prefetch={true} {...stylex.props(styles.textLink)}>
              {dict.dashboard.openPipeline}
            </Link>
          </header>
          <WeekQueueList items={week} />
        </section>
      ) : null}

      {stats.latest ? (
        <article {...stylex.props(styles.latest)} data-tour="latest">
          <div>
            <div {...stylex.props(styles.latestMeta)}>
              <p {...stylex.props(styles.mutedSm)}>{dict.dashboard.latestOpening}</p>
              <VerdictBadge verdict={stats.latest.verdict} />
            </div>
            <h2 {...stylex.props(styles.latestTitle)}>
              {stats.latest.jobTitle || dict.dashboard.latestOpening}
            </h2>
            <p {...stylex.props(styles.latestHeadline)}>{stats.latest.headline}</p>
            {stats.latest.company ? (
              <p {...stylex.props(styles.latestCompany)}>{stats.latest.company}</p>
            ) : null}
          </div>
          <div {...stylex.props(styles.latestScoreRow)}>
            <div {...stylex.props(styles.scoreBlock)}>
              <p
                {...sx(
                  "num",
                  styles.scoreValue,
                  stats.latest.verdict === "fit"
                    ? styles.scoreFit
                    : stats.latest.verdict === "partial"
                      ? styles.scorePartial
                      : styles.scoreMiss,
                )}
              >
                {stats.latest.score}
              </p>
              <ScoreMeter
                score={stats.latest.score}
                showValue={false}
                label={fill(dict.dashboard.latestScore, { score: stats.latest.score })}
              />
            </div>
            <div {...stylex.props(styles.wrapGap3)}>
              <Button asChild xstyle={styles.btnH10}>
                <Link href={`/analyses/${stats.latest.id}`} prefetch={true}>
                  {dict.dashboard.openResult}
                </Link>
              </Button>
              {recent.length > 1 ? (
                <Button asChild variant="outline" xstyle={styles.btnH10}>
                  <Link href="/analyses" prefetch={true}>
                    {fill(dict.dashboard.seeAll, { count: analyses.length })}
                  </Link>
                </Button>
              ) : null}
            </div>
          </div>
        </article>
      ) : (
        <div {...stylex.props(styles.emptyLatest)} data-tour="latest">
          <p {...stylex.props(styles.medium)}>{dict.dashboard.noAnalysis}</p>
          <p {...stylex.props(styles.emptyCopy)}>{dict.dashboard.noAnalysisCopy}</p>
        </div>
      )}

      <EveCoach
        page="dashboard"
        analysisId={stats.latest?.id}
        hasResume={hasResume}
        hasAnalysis={Boolean(stats.latest)}
      />

      {recent.length > 0 ? (
        <section {...stylex.props(styles.recent)}>
          <header {...stylex.props(styles.recentHead)}>
            <h2 {...stylex.props(styles.sectionTitle)}>{dict.dashboard.recent}</h2>
            <Link
              href="/analyses"
              prefetch={true}
              {...stylex.props(styles.textLink)}
            >
              {dict.dashboard.viewAll}
            </Link>
          </header>
          <div {...stylex.props(styles.recentBody)}>
            <RecentAnalysesTable items={recent} />
          </div>
        </section>
      ) : null}
    </div>
  );
}
