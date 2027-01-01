"use client";

import * as stylex from "@stylexjs/stylex";
import { PreloadStatus } from "@/components/app/preload-status";
import { WorkspaceBootFeedback } from "@/components/app/workspace-boot-feedback";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/lib/i18n/provider";
import { color } from "@/styles/tokens.stylex";

const styles = stylex.create({
  shell: {
    display: "grid",
    minHeight: "100svh",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (min-width: 768px)": "16rem minmax(0, 1fr)",
    },
  },
  aside: {
    display: {
      default: "none",
      "@media (min-width: 768px)": "block",
    },
    backgroundColor: color.sidebar,
    padding: "1rem",
  },
  brand: {
    height: "2rem",
    width: "7rem",
    backgroundColor: color.sidebarAccent,
  },
  nav: {
    marginTop: "2rem",
    display: "grid",
    gap: "0.5rem",
  },
  navItem: {
    height: "2.5rem",
    backgroundColor: color.sidebarAccent,
  },
  main: {
    display: "grid",
    gap: "1.5rem",
    paddingInline: {
      default: "1rem",
      "@media (min-width: 768px)": "2rem",
    },
    paddingBlock: {
      default: "1.5rem",
      "@media (min-width: 768px)": "2rem",
    },
  },
  title: {
    height: "2.25rem",
    width: "12rem",
  },
  copy: {
    height: "1rem",
    width: "20rem",
    maxWidth: "100%",
  },
  stats: {
    display: "grid",
    gap: "0.75rem",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (min-width: 640px)": "repeat(3, minmax(0, 1fr))",
    },
  },
  stat: {
    height: "6rem",
  },
  panel: {
    height: "18rem",
  },
});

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
