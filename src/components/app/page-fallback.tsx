"use client";

import * as stylex from "@stylexjs/stylex";
import { ProgressStatus } from "@/components/app/progress-status";
import { useI18n } from "@/lib/i18n/provider";
import { Skeleton } from "@/components/ui/skeleton";
import { styles } from "@/styles/components/app/page-fallback.stylex";

export function PageFallback() {
  const { dict } = useI18n();
  return (
    <div {...stylex.props(styles.stack)} aria-busy="true" data-view-loading="true">
      <ProgressStatus title={dict.loading.view} detail={dict.loading.viewDetail} />
      <div {...stylex.props(styles.intro)}>
        <Skeleton xstyle={[styles.h9, styles.w48]} />
        <Skeleton xstyle={[styles.h4, styles.w80, styles.maxFull]} />
      </div>
      <div {...stylex.props(styles.cards)}>
        <Skeleton xstyle={styles.h20} />
        <Skeleton xstyle={styles.h20} />
        <Skeleton xstyle={styles.h20} />
        <Skeleton xstyle={styles.h20} />
      </div>
      <Skeleton xstyle={styles.h72} />
    </div>
  );
}

export function DashboardFallback() {
  const { dict } = useI18n();
  return (
    <div {...stylex.props(styles.stack)} aria-busy="true" data-view-loading="true">
      <ProgressStatus title={dict.loading.dashboard} detail={dict.loading.viewDetail} />
      <div {...stylex.props(styles.statsStrip)}>
        <Skeleton xstyle={[styles.h20, styles.square]} />
        <Skeleton xstyle={[styles.h20, styles.square]} />
        <Skeleton xstyle={[styles.h20, styles.square]} />
        <Skeleton xstyle={[styles.h20, styles.square]} />
      </div>
      <div {...stylex.props(styles.dashboardSplit)}>
        <Skeleton xstyle={styles.h80} />
        <Skeleton xstyle={styles.h80} />
      </div>
      <Skeleton xstyle={styles.h28} />
    </div>
  );
}

export function ResumeFallback() {
  const { dict } = useI18n();
  return (
    <div {...stylex.props(styles.stack)} aria-busy="true" data-view-loading="true">
      <ProgressStatus title={dict.loading.resume} detail={dict.loading.viewDetail} />
      <div {...stylex.props(styles.statsStrip)}>
        <Skeleton xstyle={[styles.h20, styles.square]} />
        <Skeleton xstyle={[styles.h20, styles.square]} />
        <Skeleton xstyle={[styles.h20, styles.square]} />
        <Skeleton xstyle={[styles.h20, styles.square]} />
      </div>
      <Skeleton xstyle={styles.h48} />
      <Skeleton xstyle={styles.h72} />
    </div>
  );
}

export function AnalysesFallback() {
  const { dict } = useI18n();
  return (
    <div {...stylex.props(styles.stackTight)} aria-busy="true" data-view-loading="true">
      <ProgressStatus title={dict.loading.analyses} detail={dict.loading.viewDetail} />
      <Skeleton xstyle={[styles.h11, styles.maxMd]} />
      <Skeleton xstyle={styles.h72} />
    </div>
  );
}

export function PipelineFallback() {
  const { dict } = useI18n();
  return (
    <div {...stylex.props(styles.stack)} aria-busy="true" data-view-loading="true">
      <ProgressStatus title={dict.loading.pipeline} detail={dict.loading.viewDetail} />
      <Skeleton xstyle={styles.h40} />
      <div {...stylex.props(styles.pipeline)}>
        <Skeleton xstyle={styles.h64} />
        <Skeleton xstyle={styles.h64} />
        <Skeleton xstyle={styles.h64} />
        <Skeleton xstyle={styles.h64} />
      </div>
    </div>
  );
}

export function SettingsFallback() {
  const { dict } = useI18n();
  return (
    <div {...stylex.props(styles.stack)} aria-busy="true" data-view-loading="true">
      <ProgressStatus title={dict.loading.settings} detail={dict.loading.viewDetail} />
      <Skeleton xstyle={styles.h48} />
      <Skeleton xstyle={styles.h40} />
      <Skeleton xstyle={styles.h36} />
    </div>
  );
}

export function AnalysisDetailFallback() {
  const { dict } = useI18n();
  return (
    <div {...stylex.props(styles.stack)} aria-busy="true" data-view-loading="true">
      <ProgressStatus title={dict.loading.opening} detail={dict.loading.comparisonDetail} />
      <div {...stylex.props(styles.detailHead)}>
        <div {...stylex.props(styles.detailCopy)}>
          <Skeleton xstyle={[styles.h4, styles.w56]} />
          <Skeleton xstyle={[styles.h9, styles.w80, styles.maxFull]} />
          <Skeleton xstyle={[styles.h16, styles.full, styles.max3xl]} />
        </div>
        <Skeleton xstyle={[styles.h24, styles.w24]} />
      </div>
      <Skeleton xstyle={styles.h32} />
      <Skeleton xstyle={styles.h72} />
    </div>
  );
}

export function CompareFallback() {
  const { dict } = useI18n();
  return (
    <div {...stylex.props(styles.stack)} aria-busy="true" data-view-loading="true">
      <ProgressStatus title={dict.loading.compare} detail={dict.loading.compareDetail} />
      <Skeleton xstyle={styles.h12} />
      <div {...stylex.props(styles.compare)}>
        <Skeleton xstyle={styles.h80} />
        <Skeleton xstyle={styles.h80} />
      </div>
    </div>
  );
}
