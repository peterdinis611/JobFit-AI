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
  getAnalysis,
  getProfile,
  listAnalyses,
  listResumeRevisions,
} from "@/server/db/queries";
import { ResumeFallback } from "@/components/app/page-fallback";
import { RouteShell } from "@/components/app/route-shell";
import { requireUser } from "@/lib/auth";
import { appRouteFor } from "@/lib/app-routes";
import { EveCoach } from "@/components/eve/eve-coach";

export const metadata: Metadata = privatePageMetadata({
  title: "Resume",
  description: "Upload a PDF or paste the resume text, keep more than one version, and restore an earlier save.",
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
      <div className="grid gap-6">
        <PageHeader
          title={appRouteFor("/resume")!.title}
          description={appRouteFor("/resume")!.description}
          crumbs={[...appRouteFor("/resume")!.crumbs]}
          action={
            <Button asChild variant="outline" className="h-10">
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
    latest ? getAnalysis(user.id, latest.id) : Promise.resolve(null),
  ]);
  const stillMissing =
    resume && latestDetail
      ? latestDetail.result.keywordsMissing.filter(
          (keyword) => !resume.text.toLowerCase().includes(keyword.toLowerCase()),
        )
      : [];
  const compareTarget = analyses.length > 1 ? analyses[1] : null;

  return (
    <div className="grid gap-6">
      {resume && insight ? (
        <>
          <div
            className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 xl:grid-cols-4"
            data-tour="resume-stats"
          >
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
            <section className="grid gap-2 rounded-2xl border border-border bg-card p-5">
              <div className="flex items-end justify-between gap-3">
                <p className="text-sm text-muted-foreground">Latest fit</p>
                <p className="num text-sm">{latest.score} / 100</p>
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

          <section
            className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
            data-tour="resume-delete"
          >
            <div>
              <h2 className="text-base font-semibold tracking-[-0.03em]">Your resume data</h2>
              <p className="mt-1 text-sm text-muted-foreground">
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
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Last opening</CardTitle>
                  <CardDescription>
                    {latest.jobTitle || "Job opening"}
                    {latest.company ? ` · ${latest.company}` : ""} · {latest.score} ·{" "}
                    {verdictLabel(latest.verdict)}
                  </CardDescription>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" className="h-10">
                    <Link href={`/analyses/${latest.id}`} prefetch={true}>
                      Open result
                    </Link>
                  </Button>
                  {compareTarget ? (
                    <Button asChild variant="outline" className="h-10">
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
                    <p className="text-sm text-muted-foreground">
                      These terms from the last opening are still missing on the resume.
                    </p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {stillMissing.slice(0, 8).map((keyword) => (
                        <li key={keyword}>
                          <Badge variant="outline">{keyword}</Badge>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    The last comparison did not leave missing keywords on this resume.
                  </p>
                )}
              </CardContent>
            </Card>
          ) : null}
        </>
      ) : null}

      <article className="overflow-hidden rounded-2xl border border-border bg-card" data-tour="resume-upload">
        <header className="border-b border-border px-5 py-4">
          <h2 className="text-base font-semibold tracking-[-0.03em]">
            {resume ? "Replace this resume" : "Add your resume"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {resume
              ? "Drag a PDF onto the sheet, or paste the resume text. The original file stays available when a PDF was saved."
              : "This page starts empty. Upload a PDF or paste the resume text."}
          </p>
        </header>
        <div className="p-5">
          <ResumeForm
            filename={resume?.filename}
            resumeId={resume?.id}
            dropLabel="Drop a PDF to replace the resume in use"
          />
        </div>
      </article>

      {resume ? (
        <article className="overflow-hidden rounded-2xl border border-border bg-card" data-tour="resume-new">
          <header className="border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold tracking-[-0.03em]">Add another version</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Upload a second PDF or paste another version without replacing the one in use.
            </p>
          </header>
          <div className="p-5">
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
