"use client";

import * as stylex from "@stylexjs/stylex";
import { WorkspaceBootFeedback } from "@/components/app/workspace-boot-feedback";
import { Skeleton } from "@/components/ui/skeleton";
import { styles } from "@/styles/components/app/app-shell-fallback.stylex";

export function AppShellFallback() {
  return (
    <div {...stylex.props(styles.shell)} aria-busy="true" data-view-loading="true">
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
        <WorkspaceBootFeedback />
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
