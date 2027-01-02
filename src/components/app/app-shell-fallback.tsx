"use client";

import * as stylex from "@stylexjs/stylex";
import { PreloadStatus } from "@/components/app/preload-status";
import { WorkspaceBootFeedback } from "@/components/app/workspace-boot-feedback";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/lib/i18n/provider";
import { styles } from "@/styles/components/app/app-shell-fallback.stylex";

export function AppShellFallback() {
  const { dict } = useI18n();
  return (
    <div {...stylex.props(styles.shell)} aria-busy="true">
      <WorkspaceBootFeedback />
      <aside {...stylex.props(styles.aside)}>
        <Skeleton xstyle={styles.brand} />
        <div {...stylex.props(styles.nav)}>
          <Skeleton xstyle={styles.navItem} />
          <Skeleton xstyle={styles.navItem} />
          <Skeleton xstyle={styles.navItem} />
          <Skeleton xstyle={styles.navItem} />
          <Skeleton xstyle={styles.navItem} />
        </div>
      </aside>
      <div {...stylex.props(styles.main)}>
        <PreloadStatus label={dict.loading.workspace} />
        <Skeleton xstyle={styles.title} />
        <Skeleton xstyle={styles.copy} />
        <div {...stylex.props(styles.stats)}>
          <Skeleton xstyle={styles.stat} />
          <Skeleton xstyle={styles.stat} />
          <Skeleton xstyle={styles.stat} />
        </div>
        <Skeleton xstyle={styles.panel} />
      </div>
    </div>
  );
}
