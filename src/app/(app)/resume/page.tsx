import { Suspense } from "react";
import Link from "next/link";
import { CopyButton } from "@/components/analysis/copy-button";
import { PageHeader } from "@/components/app/page-header";
import { ResumeForm } from "@/components/forms/resume-form";
import { StatCard } from "@/components/app/stat-card";
import { EmbeddedPdf } from "@/components/pdf/embedded-pdf";
import { DownloadResumeButton } from "@/components/resume/download-resume-button";
import { ResumeInsightPanel } from "@/components/resume/resume-insight";
import { ResumeLibrary } from "@/components/resume/resume-library";
import { Button } from "@/components/ui/button";
import { inspectResume } from "@/lib/resume/inspect";
import { verdictLabel } from "@/lib/match/score";
import {
  getAnalysis,
  getProfile,
  listAnalyses,
  listResumeRevisions,
} from "@/server/db/queries";
import { ResumeFallback } from "@/components/app/page-fallback";
import { requireUser } from "@/lib/auth";

function formatWhen(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function ResumePage() {
  return (
    <div className="grid gap-6">
      <PageHeader
        title="Resume"
        description="Upload a PDF, keep more than one version, and restore an earlier save."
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

  return (
    <div className="grid gap-6">
      {resume && insight ? (
        <>
          <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 xl:grid-cols-4">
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

          <ResumeLibrary
            resumes={profile.resumes}
            activeId={resume.id}
            revisions={revisions}
          />

          <ResumeInsightPanel insight={insight} />

          <EmbeddedPdf src={`/api/resumes/${resume.id}/pdf`} title="Resume PDF" />

          <article className="overflow-hidden rounded-2xl border border-border bg-card">
            <header className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-base font-semibold tracking-[-0.03em]">
                  {resume.label} · {resume.filename}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Text read from the PDF · {insight.characters} characters · {insight.words} words
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm text-muted-foreground">Updated {formatWhen(resume.updatedAt)}</p>
                <CopyButton text={resume.text} label="Copy text" />
                <DownloadResumeButton filename={resume.filename} text={resume.text} />
                {resume.hasFile ? (
                  <Button asChild variant="outline" className="h-10">
                    <a href={`/api/resumes/${resume.id}/original`}>Download original</a>
                  </Button>
                ) : null}
              </div>
            </header>
            <pre className="max-h-[28rem] overflow-auto whitespace-pre-wrap px-5 py-4 text-sm leading-relaxed">
              {resume.text}
            </pre>
          </article>

          {latest ? (
            <section className="overflow-hidden rounded-2xl border border-border bg-card">
              <header className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold tracking-[-0.03em]">Last opening</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {latest.jobTitle || "Job opening"}
                    {latest.company ? ` · ${latest.company}` : ""} · {latest.score} ·{" "}
                    {verdictLabel(latest.verdict)}
                  </p>
                </div>
                <Button asChild variant="outline" className="h-10">
                  <Link href={`/analyses/${latest.id}`} prefetch={true}>
                    Open result
                  </Link>
                </Button>
              </header>
              <div className="px-5 py-4">
                {stillMissing.length > 0 ? (
                  <>
                    <p className="text-sm text-muted-foreground">
                      These terms from the last opening are still missing on the resume.
                    </p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {stillMissing.slice(0, 8).map((keyword) => (
                        <li
                          key={keyword}
                          className="rounded-full border border-border px-3 py-1 text-sm"
                        >
                          {keyword}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    The last comparison did not leave missing keywords on this resume.
                  </p>
                )}
              </div>
            </section>
          ) : null}
        </>
      ) : null}

      <article className="overflow-hidden rounded-2xl border border-border bg-card">
        <header className="border-b border-border px-5 py-4">
          <h2 className="text-base font-semibold tracking-[-0.03em]">
            {resume ? "Replace this resume" : "Add your resume"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Drag a PDF onto the sheet. The original file stays available for preview and download.
          </p>
        </header>
        <div className="p-5">
          <ResumeForm filename={resume?.filename} resumeId={resume?.id} />
        </div>
      </article>

      {resume ? (
        <article className="overflow-hidden rounded-2xl border border-border bg-card">
          <header className="border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold tracking-[-0.03em]">Add another version</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Upload a second PDF without replacing the one in use.
            </p>
          </header>
          <div className="p-5">
            <ResumeForm asNew label="Product resume" />
          </div>
        </article>
      ) : null}
    </div>
  );
}
