import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import Link from "next/link";
import { privatePageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/app/page-header";
import { PipelineBoard } from "@/components/pipeline/pipeline-board";
import { WeekQueueList } from "@/components/pipeline/week-queue-list";
import { Button } from "@/components/ui/button";
import { listAnalyses } from "@/server/db/queries";
import { PipelineFallback } from "@/components/app/page-fallback";
import { RouteShell } from "@/components/app/route-shell";
import { requireUser } from "@/lib/auth";
import { appRouteFor } from "@/lib/app-routes";
import { weekQueue } from "@/lib/week-queue";

export const metadata: Metadata = privatePageMetadata({
  title: "Pipeline",
  description: "See what to send this week, then move openings across saved, applied, interview, and rejected.",
});

const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1.5rem",
  },
  btnH10: {
    height: "2.5rem",
  },
});

export default function PipelinePage() {
  return (
    <Suspense fallback={<RouteShell href="/pipeline" />}>
      <AuthenticatedPipeline />
    </Suspense>
  );
}

async function AuthenticatedPipeline() {
  await requireUser();
  return (
    <div {...stylex.props(styles.stack)}>
      <PageHeader
        title={appRouteFor("/pipeline")!.title}
        description={appRouteFor("/pipeline")!.description}
        crumbs={[...appRouteFor("/pipeline")!.crumbs]}
        action={
          <Button asChild xstyle={styles.btnH10}>
            <Link href="/dashboard" prefetch={true}>
              New comparison
            </Link>
          </Button>
        }
      />
      <Suspense fallback={<PipelineFallback />}>
        <PipelineContent />
      </Suspense>
    </div>
  );
}

async function PipelineContent() {
  const user = await requireUser();
  const analyses = await listAnalyses(user.id);
  await io();
  const week = weekQueue(analyses, new Date());

  return (
    <div {...stylex.props(styles.stack)}>
      <section className="pipeline-week-panel" data-tour="pipeline-week">
        <header>
          <p>This week</p>
          <h2>What still needs a send, a follow-up, or a date</h2>
        </header>
        <WeekQueueList items={week} />
      </section>
      <section data-tour="pipeline-board">
        <PipelineBoard items={analyses} />
      </section>
    </div>
  );
}
