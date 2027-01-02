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
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { localizedRoute } from "@/lib/i18n/labels";
import { weekQueue } from "@/lib/week-queue";
import { styles as pageStyles } from "@/styles/app/(app)/pipeline/page.stylex";
import { styles } from "@/styles/components/pipeline/pipeline.stylex";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getRequestI18n();
  return privatePageMetadata({
    title: dict.nav.pipelineTitle,
    description: dict.nav.pipelineDescription,
  });
}

export default function PipelinePage() {
  return (
    <Suspense fallback={<RouteShell href="/pipeline" />}>
      <AuthenticatedPipeline />
    </Suspense>
  );
}

async function AuthenticatedPipeline() {
  await requireUser();
  const { dict } = await getRequestI18n();
  const route = localizedRoute(dict, "/pipeline")!;
  return (
    <div {...stylex.props(pageStyles.stack)}>
      <PageHeader
        title={route.title}
        description={route.description}
        crumbs={route.crumbs}
        action={
          <Button asChild xstyle={pageStyles.btnH10}>
            <Link href="/dashboard" prefetch={true}>
              {dict.pipeline.newComparison}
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
  const { dict } = await getRequestI18n();
  const analyses = await listAnalyses(user.id);
  await io();
  const week = weekQueue(analyses, new Date());

  return (
    <div {...stylex.props(pageStyles.stack)}>
      <section aria-labelledby="pipeline-week-title" data-tour="pipeline-week" {...stylex.props(styles.weekPanel)}>
        <header {...stylex.props(styles.weekHead)}>
          <p {...stylex.props(styles.weekKicker)}>{dict.pipeline.thisWeek}</p>
          <h2 id="pipeline-week-title" {...stylex.props(styles.weekTitle)}>
            {dict.pipeline.weekTitle}
          </h2>
        </header>
        <WeekQueueList items={week} />
      </section>
      <section aria-labelledby="pipeline-board-title" data-tour="pipeline-board">
        <h2 id="pipeline-board-title" className="sr-only">
          {dict.pipeline.boardLabel}
        </h2>
        <PipelineBoard items={analyses} />
      </section>
    </div>
  );
}
