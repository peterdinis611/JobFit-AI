"use client";

import * as stylex from "@stylexjs/stylex";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/lib/i18n/provider";
import { styles } from "@/styles/components/app/progress-status.stylex";

export function ProgressStatus({
  title,
  detail,
  compact = false,
}: {
  title: string;
  detail?: string;
  compact?: boolean;
}) {
  const { dict } = useI18n();

  return (
    <div
      {...stylex.props(styles.status, compact && styles.compact)}
      role="status"
      aria-live="polite"
    >
      <div {...stylex.props(styles.head)}>
        <span {...stylex.props(styles.mark)} aria-hidden="true">
          <Spinner aria-hidden="true" />
        </span>
        <div {...stylex.props(styles.copy)}>
          <p {...stylex.props(styles.title)}>{title}</p>
          {detail ? <p {...stylex.props(styles.detail)}>{detail}</p> : null}
        </div>
      </div>
      <div
        {...stylex.props(styles.rail)}
        aria-hidden="true"
        title={dict.common.loading}
      >
        <span {...stylex.props(styles.fill)} />
      </div>
    </div>
  );
}
