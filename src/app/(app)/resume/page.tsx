import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { privatePageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/app/page-header";
import { PdfDropScope } from "@/components/forms/pdf-drop-scope";
import { ResumeForm } from "@/components/forms/resume-form";
import { StatCard } from "@/components/app/stat-card";
import { EmbeddedPdf } from "@/components/pdf/embedded-pdf";
import { ResumeInsightPanel } from "@/components/resume/resume-insight";
import { ResumeLatestDiff } from "@/components/resume/resume-revision-diff";
import { ResumeLibrary } from "@/components/resume/resume-library";
import { ResumeTextPanel } from "@/components/resume/resume-text-panel";
import { DeleteResumeButton } from "@/components/resume/delete-resume-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreMeter } from "@/components/analysis/score-meter";
import { inspectResume } from "@/lib/resume/inspect";
import { fill } from "@/lib/i18n/config";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { localizedRoute, verdictCopy } from "@/lib/i18n/labels";
import { getResumeWorkspace } from "@/server/db/queries";
import { ResumeFallback } from "@/components/app/page-fallback";
import { RouteShell } from "@/components/app/route-shell";
import { requireUser } from "@/lib/auth";
import { sx } from "@/lib/sx";
import { EveCoach } from "@/components/eve/eve-coach";
import { color, radius } from "@/styles/tokens.stylex";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getRequestI18n();
  return privatePageMetadata({
    title: dict.nav.resumeTitle,
    description: dict.nav.resumeDescription,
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
  fitPanel: {
    display: "grid",
    gap: "0.5rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.25rem",
  },
  fitHead: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: "0.75rem",
  },
  mutedSm: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  numSm: {
    fontSize: "0.875rem",
  },
  deletePanel: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 640px)": "row",
    },
    gap: "0.75rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.25rem",
    alignItems: {
      default: null,
      "@media (min-width: 640px)": "center",
    },
    justifyContent: {
      default: null,
      "@media (min-width: 640px)": "space-between",
    },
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
  cardHeader: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 640px)": "row",
    },
    gap: "0.75rem",
    alignItems: {
      default: null,
      "@media (min-width: 640px)": "center",
    },
    justifyContent: {
      default: null,
      "@media (min-width: 640px)": "space-between",
    },
  },
  wrapGap2: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  keywordList: {
    marginTop: "0.75rem",
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  article: {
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
  pad5: {
    padding: "1.25rem",
  },
});

export default function ResumePage() {
  return (
    <Suspense fallback={<RouteShell href="/resume" />}>
      <AuthenticatedResume />
    </Suspense>
  );
}

async function AuthenticatedResume() {
  await requireUser();
  const { dict } = await getRequestI18n();
  const route = localizedRoute(dict, "/resume")!;
  return (
    <PdfDropScope hint={dict.resume.dropHint}>
      <div {...stylex.props(styles.stack)}>
        <PageHeader
          title={route.title}
          description={route.description}
          crumbs={route.crumbs}
          action={
            <Button asChild variant="outline" xstyle={styles.btnH10}>
              <Link href="/dashboard" prefetch={true}>
                {dict.nav.dashboardTitle}
              </Link>
            </Button>
          }
        />
        <Suspense fallback={<ResumeFallback />}>
          <ResumeContent />
        </Suspense>
      </div>
    </PdfDropScope>
  );
}

async function ResumeContent() {
  const user = await requireUser();
  const { dict } = await getRequestI18n();
  const { profile, analyses, revisions, latestDetail } = await getResumeWorkspace(user.id);
  const resume = profile.resume;
  const insight = resume ? inspectResume(resume.text) : null;
  const latest = analyses[0] ?? null;
  const stillMissing =
    resume && latestDetail
      ? latestDetail.result.keywordsMissing.filter(
          (keyword) => !resume.text.toLowerCase().includes(keyword.toLowerCase()),
        )
      : [];
  const compareTarget = analyses.length > 1 ? analyses[1] : null;

  return (
    <div {...stylex.props(styles.stack)}>
      {resume && insight ? (
        <>
          <div {...stylex.props(styles.stats)} data-tour="resume-stats">
            <StatCard label={dict.resume.words} value={String(insight.words)} />
            <StatCard label={dict.resume.skills} value={String(insight.skills.length)} />
            <StatCard
              label={dict.resume.checks}
              value={`${insight.readyCount} / ${insight.checks.length}`}
            />
            <StatCard
              label={dict.resume.latestFit}
              value={latest ? `${latest.score} · ${verdictCopy(dict, latest.verdict)}` : dict.common.empty}
              href={latest ? `/analyses/${latest.id}` : undefined}
            />
          </div>

          {latest ? (
            <section {...stylex.props(styles.fitPanel)}>
              <div {...stylex.props(styles.fitHead)}>
                <p {...stylex.props(styles.mutedSm)}>{dict.resume.latestFit}</p>
                <p {...sx("num", styles.numSm)}>{latest.score} / 100</p>
              </div>
              <ScoreMeter
                score={latest.score}
                showValue={false}
                label={fill(dict.resume.latestFitScore, { score: latest.score })}
              />
            </section>
          ) : null}

          {resume.hasFile ? (
            <div data-tour="resume-pdf">
              <EmbeddedPdf src={`/api/resumes/${resume.id}/pdf`} title={dict.resume.pdfTitle} />
            </div>
          ) : null}

          <div data-tour="resume-library">
            <ResumeLibrary
              resumes={profile.resumes}
              activeId={resume.id}
              revisions={revisions}
            />
          </div>

          <section {...stylex.props(styles.deletePanel)} data-tour="resume-delete">
            <div>
              <h2 {...stylex.props(styles.sectionTitle)}>{dict.resume.dataTitle}</h2>
              <p {...stylex.props(styles.sectionCopy)}>{dict.resume.dataCopy}</p>
            </div>
            <DeleteResumeButton resumeId={resume.id} />
          </section>

          <ResumeLatestDiff
            currentLabel={resume.label}
            currentText={resume.text}
            previous={
              revisions[0] && revisions[0].text === resume.text
                ? (revisions[1] ?? null)
                : (revisions[0] ?? null)
            }
          />

          <ResumeInsightPanel insight={insight} />

          <EveCoach
            page="resume"
            analysisId={latest?.id}
            hasResume
            hasAnalysis={Boolean(latest)}
          />

          <ResumeTextPanel
            label={resume.label}
            filename={resume.filename}
            text={resume.text}
            characters={insight.characters}
            words={insight.words}
            updatedAt={resume.updatedAt}
            resumeId={resume.id}
            hasFile={resume.hasFile}
          />

          {latest ? (
            <Card>
              <CardHeader xstyle={styles.cardHeader}>
                <div>
                  <CardTitle>{dict.resume.lastOpening}</CardTitle>
                  <CardDescription>
                    {latest.jobTitle || dict.resume.jobOpening}
                    {latest.company ? ` · ${latest.company}` : ""} · {latest.score} ·{" "}
                    {verdictCopy(dict, latest.verdict)}
                  </CardDescription>
                </div>
                <div {...stylex.props(styles.wrapGap2)}>
                  <Button asChild variant="outline" xstyle={styles.btnH10}>
                    <Link href={`/analyses/${latest.id}`} prefetch={true}>
                      {dict.resume.openResult}
                    </Link>
                  </Button>
                  {compareTarget ? (
                    <Button asChild variant="outline" xstyle={styles.btnH10}>
                      <Link
                        href={`/analyses/compare?left=${latest.id}&right=${compareTarget.id}`}
                        prefetch={true}
                      >
                        {dict.resume.diffOpenings}
                      </Link>
                    </Button>
                  ) : null}
                </div>
              </CardHeader>
              <CardContent>
                {stillMissing.length > 0 ? (
                  <>
                    <p {...stylex.props(styles.mutedSm)}>
                      {dict.resume.missingTerms}
                    </p>
                    <ul {...stylex.props(styles.keywordList)}>
                      {stillMissing.slice(0, 8).map((keyword) => (
                        <li key={keyword}>
                          <Badge variant="outline">{keyword}</Badge>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p {...stylex.props(styles.mutedSm)}>
                    {dict.resume.noMissing}
                  </p>
                )}
              </CardContent>
            </Card>
          ) : null}
        </>
      ) : null}

      <article {...stylex.props(styles.article)} data-tour="resume-upload">
        <header {...stylex.props(styles.articleHead)}>
          <h2 {...stylex.props(styles.sectionTitle)}>
            {resume ? dict.resume.replace : dict.resume.add}
          </h2>
          <p {...stylex.props(styles.sectionCopy)}>
            {resume ? dict.resume.replaceCopy : dict.resume.emptyCopy}
          </p>
        </header>
        <div {...stylex.props(styles.pad5)}>
          <ResumeForm
            filename={resume?.filename}
            resumeId={resume?.id}
            dropLabel={dict.resume.dropReplace}
          />
        </div>
      </article>

      {resume ? (
        <article {...stylex.props(styles.article)} data-tour="resume-new">
          <header {...stylex.props(styles.articleHead)}>
            <h2 {...stylex.props(styles.sectionTitle)}>{dict.resume.another}</h2>
            <p {...stylex.props(styles.sectionCopy)}>{dict.resume.anotherCopy}</p>
          </header>
          <div {...stylex.props(styles.pad5)}>
            <ResumeForm
              asNew
              label={dict.resume.product}
              dropLabel={dict.resume.dropAnother}
            />
          </div>
        </article>
      ) : null}
    </div>
  );
}
