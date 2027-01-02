"use client";

import * as stylex from "@stylexjs/stylex";
import { ProgressStatus } from "@/components/app/progress-status";
import { useI18n } from "@/lib/i18n/provider";
import { sx } from "@/lib/sx";
import { landing } from "@/styles/components/landing/landing-shell.stylex";

export function LandingSkeleton() {
  const { dict } = useI18n();
  return (
    <div {...sx("landing-home", landing.home)} aria-busy="true" aria-live="polite" data-view-loading="true">
      <div {...stylex.props(landing.shell)}>
        <div className="landing-skeleton-header">
          <span className="landing-skeleton-block landing-skeleton-brand" />
          <span className="landing-skeleton-block landing-skeleton-nav" />
          <span className="landing-skeleton-block landing-skeleton-cta" />
        </div>
        <div className="landing-skeleton-hero">
          <div>
            <ProgressStatus title={dict.loading.site} detail={dict.loading.viewDetail} />
            <span className="landing-skeleton-block landing-skeleton-title" />
            <span className="landing-skeleton-block landing-skeleton-title landing-skeleton-title-short" />
            <span className="landing-skeleton-block landing-skeleton-line" />
            <span className="landing-skeleton-block landing-skeleton-line" />
            <span className="landing-skeleton-block landing-skeleton-search" />
          </div>
          <span className="landing-skeleton-block landing-skeleton-visual" />
        </div>
      </div>
    </div>
  );
}
