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
import { verdictLabel } from "@/lib/match/score";
import {
  getAnalysisPage,
  getProfile,
  listAnalyses,
  listResumeRevisions,
} from "@/server/db/queries";
import { ResumeFallback } from "@/components/app/page-fallback";
import { RouteShell } from "@/components/app/route-shell";
import { requireUser } from "@/lib/auth";
import { sx } from "@/lib/sx";
import { appRouteFor } from "@/lib/app-routes";
import { EveCoach } from "@/components/eve/eve-coach";
import { color, radius } from "@/styles/tokens.stylex";

export const metadata: Metadata = privatePageMetadata({
  title: "Resume",
  description: "Upload a PDF or paste the resume text, keep more than one version, and restore an earlier save.",
});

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
  return (
    <PdfDropScope hint="Drop a PDF onto the last resume form you used">
      <div {...stylex.props(styles.stack)}>
        <PageHeader
          title={appRouteFor("/resume")!.title}
          description={appRouteFor("/resume")!.description}
          crumbs={[...appRouteFor("/resume")!.crumbs]}
          action={
            <Button asChild variant="outline" xstyle={styles.btnH10}>
              <Link href="/dashboard" prefetch={true}>
                Check an opening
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
  const [profile, analyses] = await Promise.all([
    getProfile(user.id),
    listAnalyses(user.id),
  ]);
  const resume = profile.resume;
  const insight = resume ? inspectResume(resume.text) : null;
  const latest = analyses[0] ?? null;
  const [revisions, latestDetail] = await Promise.all([
    resume ? listResumeRevisions(user.id, resume.id) : Promise.resolve([]),
    latest ? getAnalysisPage(user.id, latest.id) : Promise.resolve(null),
  ]);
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
            <StatCard label="Words" value={String(insight.words)} />
            <StatCard label="Skills found" value={String(insight.skills.length)} />
            <StatCard
              label="Resume checks"
              value={`${insight.readyCount} / ${insight.checks.length}`}
            />
            <StatCard
              label="Latest fit"
              value={latest ? `${latest.score} · ${verdictLabel(latest.verdict)}` : "—"}
              href={latest ? `/analyses/${latest.id}` : undefined}
            />
          </div>

          {latest ? (
            <section {...stylex.props(styles.fitPanel)}>
              <div {...stylex.props(styles.fitHead)}>
                <p {...stylex.props(styles.mutedSm)}>Latest fit</p>
                <p {...sx("num", styles.numSm)}>{latest.score} / 100</p>
              </div>
              <ScoreMeter
                score={latest.score}
                showValue={false}
                label={`Latest fit ${latest.score}`}
              />
            </section>
          ) : null}

          {resume.hasFile ? (
            <div data-tour="resume-pdf">
              <EmbeddedPdf src={`/api/resumes/${resume.id}/pdf`} title="Resume PDF" />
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
              <h2 {...stylex.props(styles.sectionTitle)}>Your resume data</h2>
              <p {...stylex.props(styles.sectionCopy)}>
                Remove this resume if you want an empty page, then upload a PDF or paste the text.
              </p>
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
                  <CardTitle>Last opening</CardTitle>
                  <CardDescription>
                    {latest.jobTitle || "Job opening"}
                    {latest.company ? ` · ${latest.company}` : ""} · {latest.score} ·{" "}
                    {verdictLabel(latest.verdict)}
                  </CardDescription>
                </div>
                <div {...stylex.props(styles.wrapGap2)}>
                  <Button asChild variant="outline" xstyle={styles.btnH10}>
                    <Link href={`/analyses/${latest.id}`} prefetch={true}>
                      Open result
                    </Link>
                  </Button>
                  {compareTarget ? (
                    <Button asChild variant="outline" xstyle={styles.btnH10}>
                      <Link
                        href={`/analyses/compare?left=${latest.id}&right=${compareTarget.id}`}
                        prefetch={true}
                      >
                        Diff openings
                      </Link>
                    </Button>
                  ) : null}
                </div>
              </CardHeader>
              <CardContent>
                {stillMissing.length > 0 ? (
                  <>
                    <p {...stylex.props(styles.mutedSm)}>
                      These terms from the last opening are still missing on the resume.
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
                    The last comparison did not leave missing keywords on this resume.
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
            {resume ? "Replace this resume" : "Add your resume"}
          </h2>
          <p {...stylex.props(styles.sectionCopy)}>
            {resume
              ? "Drag a PDF onto the sheet, or paste the resume text. The original file stays available when a PDF was saved."
              : "This page starts empty. Upload a PDF or paste the resume text."}
          </p>
        </header>
        <div {...stylex.props(styles.pad5)}>
          <ResumeForm
            filename={resume?.filename}
            resumeId={resume?.id}
            dropLabel="Drop a PDF to replace the resume in use"
          />
        </div>
      </article>

      {resume ? (
        <article {...stylex.props(styles.article)} data-tour="resume-new">
          <header {...stylex.props(styles.articleHead)}>
            <h2 {...stylex.props(styles.sectionTitle)}>Add another version</h2>
            <p {...stylex.props(styles.sectionCopy)}>
              Upload a second PDF or paste another version without replacing the one in use.
            </p>
          </header>
          <div {...stylex.props(styles.pad5)}>
            <ResumeForm
              asNew
              label="Product resume"
              dropLabel="Drop a PDF to save another resume version"
            />
          </div>
        </article>
      ) : null}
    </div>
  );
}
