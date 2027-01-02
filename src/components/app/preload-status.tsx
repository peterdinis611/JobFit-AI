"use client";

import * as stylex from "@stylexjs/stylex";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/lib/i18n/provider";
import { layout } from "@/styles/layout.stylex";
import { styles } from "@/styles/components/app/preload-status.stylex";

export function PreloadStatus({
  label,
}: {
  label?: string;
}) {
  const { dict } = useI18n();
  return (
    <div
      {...stylex.props(layout.row, layout.gap2, layout.sm, styles.status)}
      role="status"
      aria-live="polite"
    >
      <Spinner xstyle={styles.spinner} aria-hidden="true" />
      <span>{label ?? dict.common.loading}</span>
    </div>
  );
}

export function PreloadScreen({
  label,
}: {
  label?: string;
}) {
  return (
    <div {...stylex.props(styles.screen)} aria-busy="true" data-view-loading="true">
      <PreloadStatus label={label} />
    </div>
  );
}
