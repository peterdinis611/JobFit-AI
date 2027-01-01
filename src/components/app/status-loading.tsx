"use client";

import * as stylex from "@stylexjs/stylex";
import { BrandMark } from "@/components/brand/brand-mark";
import { useI18n } from "@/lib/i18n/provider";
import { sx } from "@/lib/sx";
import { color } from "@/styles/tokens.stylex";

const styles = stylex.create({
  screen: {
    display: "grid",
    minHeight: "100svh",
    placeItems: "center",
    paddingInline: "1rem",
    paddingBlock: "2.5rem",
  },
  panel: {
    width: "100%",
    maxWidth: "36rem",
  },
  statusRow: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  },
  label: {
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
  ghosts: {
    display: "grid",
    gap: "0.75rem",
  },
});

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
    <div {...sx("miss-screen", styles.screen)} aria-busy="true">
      <div {...sx("miss-panel miss-card miss-stage", styles.panel)}>
        <span className="miss-scan" aria-hidden />
        <div className="miss-stage-top miss-rise">
          <BrandMark />
          <p className="miss-code miss-stamp" aria-label={code}>
            {code.split("").map((digit, index) => (
              <span
                key={`${digit}-${index}`}
                className="miss-digit"
                style={{ animationDelay: `${70 + index * 80}ms` }}
              >
                {digit}
              </span>
            ))}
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
