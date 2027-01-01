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
import { requireUser } from "@/lib/auth";
import { DashboardFallback } from "@/components/app/page-fallback";
import { RouteShell } from "@/components/app/route-shell";
import { fill } from "@/lib/i18n/config";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { localizedRoute } from "@/lib/i18n/labels";
import { EveCoach } from "@/components/eve/eve-coach";
import { sx } from "@/lib/sx";
import { color, radius } from "@/styles/tokens.stylex";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getRequestI18n();
  return privatePageMetadata({
    title: dict.nav.dashboardTitle,
    description: dict.nav.dashboardDescription,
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
  btnH10Fit: {
    height: "2.5rem",
    width: "fit-content",
  },
  resumeCallout: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "color-mix(in srgb, var(--primary) 35%, transparent)",
    backgroundColor: "color-mix(in srgb, var(--primary) 4%, transparent)",
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
  },
  mediumFg: {
    fontWeight: 500,
    color: color.foreground,
  },
  calloutCopy: {
    marginTop: "0.25rem",
    maxWidth: "42rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  stats: {
    display: "grid",
    gap: 1,
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.border,
    gridTemplateColumns: {
      default: null,
      "@media (min-width: 640px)": "repeat(2, minmax(0, 1fr))",
      "@media (min-width: 1280px)": "repeat(4, minmax(0, 1fr))",
    },
  },
  split: {
    display: "grid",
    alignItems: "start",
    gap: "1rem",
    gridTemplateColumns: {
      default: null,
      "@media (min-width: 1280px)": "minmax(0, 1.12fr) minmax(0, 0.88fr)",
    },
  },
  article: {
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
  },
  articleHead: {
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
  },
  sectionTitle: {
    fontSize: "1rem",
    fontWeight: 600,
    letterSpacing: "-0.03em",
  },
  sectionCopy: {
    marginTop: "0.25rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  pad5: {
    padding: "1.25rem",
  },
  innerStack: {
    display: "grid",
    gap: "1rem",
  },
  wrapGap2: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  mutedSm: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  weekHead: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: "0.75rem",
  },
  textLink: {
    fontSize: "0.875rem",
    color: color.primary,
    textUnderlineOffset: 4,
    textDecoration: {
      default: "none",
      ":hover": "underline",
    },
  },
  latest: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 768px)": "row",
    },
    gap: "1rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.25rem",
    alignItems: {
      default: null,
      "@media (min-width: 768px)": "flex-end",
    },
    justifyContent: {
      default: null,
      "@media (min-width: 768px)": "space-between",
    },
  },
  latestMeta: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.5rem",
  },
  latestTitle: {
    marginTop: "0.5rem",
    fontSize: "1.5rem",
    letterSpacing: "-0.04em",
  },
  latestHeadline: {
    marginTop: "0.5rem",
    maxWidth: "42rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  latestCompany: {
    marginTop: "0.5rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  latestScoreRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "flex-end",
    gap: "1rem",
  },
  scoreBlock: {
    display: "grid",
    minWidth: "10rem",
    gap: "0.5rem",
  },
  scoreValue: {
    fontSize: "3rem",
    letterSpacing: "-0.05em",
  },
  scoreFit: {
    color: color.fit,
  },
  scorePartial: {
    color: color.partial,
  },
  scoreMiss: {
    color: color.destructive,
  },
  wrapGap3: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  emptyLatest: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "1.5rem",
  },
  medium: {
    fontWeight: 500,
  },
  emptyCopy: {
    marginTop: "0.25rem",
    maxWidth: "36rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  recent: {
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
  },
  recentHead: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
  },
  recentBody: {
    paddingInline: "0.5rem",
    paddingBlock: "0.25rem",
  },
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

  return (
    <div {...stylex.props(styles.stack)}>
      {!hasResume ? (
        <div {...stylex.props(styles.resumeCallout)}>
          <p {...stylex.props(styles.mediumFg)}>{dict.dashboard.saveToStart}</p>
          <p {...stylex.props(styles.calloutCopy)}>{dict.dashboard.saveToStartCopy}</p>
        </div>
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
        <section className="pipeline-week-panel" data-tour="this-week">
          <header {...stylex.props(styles.weekHead)}>
            <div>
              <p>{dict.dashboard.thisWeek}</p>
              <h2>{dict.dashboard.weekTitle}</h2>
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
