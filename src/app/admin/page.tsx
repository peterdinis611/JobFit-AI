import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { BrandMark } from "@/components/brand/brand-mark";
import { PreloadScreen } from "@/components/app/preload-status";
import { Button } from "@/components/ui/button";
import { unauthorizedHref } from "@/lib/auth-email";
import { getUser } from "@/lib/auth";
import { countAnalyses, getProfile } from "@/lib/workspace";
import { color, radius } from "@/styles/tokens.stylex";

export const metadata: Metadata = {
  title: "Admin",
  description: "Workspace admin for the signed-in jobfitAI account.",
  robots: {
    index: false,
    follow: false,
  },
};

const styles = stylex.create({
  page: {
    display: "grid",
    minHeight: "100svh",
    placeItems: "center",
    backgroundColor: color.background,
    paddingInline: "1rem",
    paddingBlock: "2.5rem",
  },
  card: {
    display: "grid",
    width: "100%",
    maxWidth: "42rem",
    gap: "1.5rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: {
      default: "1.5rem",
      "@media (min-width: 768px)": "2rem",
    },
  },
  kicker: {
    marginTop: "2rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  title: {
    marginTop: "0.5rem",
    fontSize: "1.875rem",
    fontWeight: 600,
    letterSpacing: "-0.04em",
  },
  lead: {
    marginTop: "0.75rem",
    maxWidth: "36rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
  stats: {
    display: "grid",
    gap: "0.75rem",
    gridTemplateColumns: {
      default: null,
      "@media (min-width: 640px)": "repeat(2, minmax(0, 1fr))",
    },
  },
  stat: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    paddingInline: "1rem",
    paddingBlock: "0.75rem",
  },
  statLabel: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  statValue: {
    marginTop: "0.25rem",
    fontWeight: 500,
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  btnH11: {
    height: "2.75rem",
  },
});

export default function AdminPage() {
  return (
    <Suspense fallback={<PreloadScreen label="Opening admin" />}>
      <AdminContent />
    </Suspense>
  );
}

async function AdminContent() {
  await io();
  const user = await getUser();
  if (!user) redirect(unauthorizedHref("/admin"));

  const [profile, analysisCount] = await Promise.all([
    getProfile(user.id),
    countAnalyses(user.id),
  ]);

  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.card)}>
        <BrandMark />
        <div>
          <p {...stylex.props(styles.kicker)}>Admin</p>
          <h1 {...stylex.props(styles.title)}>Workspace console</h1>
          <p {...stylex.props(styles.lead)}>
            This console shows the signed-in workspace only. Resume files and analyses stay private to this account.
          </p>
        </div>
        <dl {...stylex.props(styles.stats)}>
          <div {...stylex.props(styles.stat)}>
            <dt {...stylex.props(styles.statLabel)}>Name</dt>
            <dd {...stylex.props(styles.statValue)}>{profile.displayName}</dd>
          </div>
          <div {...stylex.props(styles.stat)}>
            <dt {...stylex.props(styles.statLabel)}>Email</dt>
            <dd {...stylex.props(styles.statValue)}>{user.email || "Not set"}</dd>
          </div>
          <div {...stylex.props(styles.stat)}>
            <dt {...stylex.props(styles.statLabel)}>Resumes</dt>
            <dd {...stylex.props(styles.statValue)}>{profile.resumes.length}</dd>
          </div>
          <div {...stylex.props(styles.stat)}>
            <dt {...stylex.props(styles.statLabel)}>Analyses</dt>
            <dd {...stylex.props(styles.statValue)}>{analysisCount}</dd>
          </div>
        </dl>
        <div {...stylex.props(styles.actions)}>
          <Button asChild xstyle={styles.btnH11}>
            <Link href="/settings" prefetch={true}>Open settings</Link>
          </Button>
          <Button asChild variant="outline" xstyle={styles.btnH11}>
            <Link href="/dashboard" prefetch={true}>Open dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
