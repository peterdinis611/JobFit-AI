"use client";

import * as stylex from "@stylexjs/stylex";
import { BrandMark } from "@/components/brand/brand-mark";
import { useI18n } from "@/lib/i18n/provider";
import { sx } from "@/lib/sx";
import { styles } from "@/styles/components/app/status-loading.stylex";

export function StatusLoading({
  code,
  label,
}: {
  code: string;
  label?: string;
}) {
  const { dict } = useI18n();
  const resolved =
    label ??
    (code === "401"
      ? dict.status.checkingAccess
      : code === "429"
        ? dict.status.checkingLimit
        : code === "404"
          ? dict.extra.lookingUp
          : code === "500"
            ? dict.extra.checkingWorkspace
            : code === "502"
              ? dict.extra.checkingConnection
              : dict.extra.checkingAvailability);
  return (
    <div {...sx("miss-screen", styles.screen)} aria-busy="true" data-view-loading="true">
      <div {...sx("miss-panel miss-card miss-stage", styles.panel)}>
        <span className="miss-scan" aria-hidden />
        <div className="miss-stage-top miss-rise">
          <BrandMark />
          <p className="miss-code miss-stamp">
            <span className="miss-digit" style={{ animationDelay: "70ms" }}>
              {code[0]}
            </span>
            <span className="miss-digit" style={{ animationDelay: "150ms" }}>
              {code[1]}
            </span>
            <span className="miss-digit" style={{ animationDelay: "230ms" }}>
              {code[2]}
            </span>
          </p>
        </div>
        <div className="miss-stage-body">
          <div {...sx("miss-rise miss-rise-2", styles.statusRow)}>
            <StatusSpinner />
            <p {...stylex.props(styles.label)} role="status" aria-live="polite">
              {resolved}
            </p>
          </div>
          <div {...sx("miss-rise miss-rise-3", styles.ghosts)} aria-hidden="true">
            <span className="status-ghost status-ghost-title" />
            <span className="status-ghost status-ghost-copy" />
            <span className="status-ghost status-ghost-copy-short" />
          </div>
        </div>
        <div className="miss-stage-actions miss-rise miss-rise-4" aria-hidden="true">
          <span className="status-ghost status-ghost-action" />
          <span className="status-ghost status-ghost-action" />
        </div>
      </div>
    </div>
  );
}

function StatusSpinner() {
  return (
    <span className="status-orbit" aria-hidden="true">
      <span className="status-orbit-square" />
      <span className="status-orbit-spin">
        <span className="status-orbit-arc" />
      </span>
      <span className="status-orbit-spin status-orbit-spin-slow">
        <span className="status-orbit-bead" />
      </span>
    </span>
  );
}
