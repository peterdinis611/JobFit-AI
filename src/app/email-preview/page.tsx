import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PreloadScreen } from "@/components/app/preload-status";
import { connection } from "next/server";
import { renderEmailPreview } from "@/lib/email-preview";
import { color, radius } from "@/styles/tokens.stylex";

export const metadata: Metadata = {
  title: "Email preview",
  robots: {
    index: false,
    follow: false,
  },
};

const styles = stylex.create({
  main: {
    minHeight: "100svh",
    backgroundColor: color.background,
    paddingInline: "1rem",
    paddingBlock: "2rem",
    color: color.foreground,
  },
  wrap: {
    marginInline: "auto",
    display: "grid",
    maxWidth: "64rem",
    gap: "2rem",
  },
  kicker: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  title: {
    marginTop: "0.25rem",
    fontSize: "1.875rem",
    letterSpacing: "-0.04em",
  },
  section: {
    display: "grid",
    gap: "0.75rem",
  },
  sectionTitle: {
    fontSize: "1.125rem",
    letterSpacing: "-0.03em",
  },
  iframe: {
    width: "100%",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: "#fff",
  },
  confirm: {
    height: "820px",
  },
  reset: {
    height: "680px",
  },
});

async function EmailPreviewContent() {
  await connection();
  const confirmHtml = await renderEmailPreview("confirm-signup.html");
  const resetHtml = await renderEmailPreview("reset-password.html");

  return (
    <main {...stylex.props(styles.main)}>
      <div {...stylex.props(styles.wrap)}>
        <header>
          <p {...stylex.props(styles.kicker)}>Local preview</p>
          <h1 {...stylex.props(styles.title)}>Auth email templates</h1>
        </header>
        <section {...stylex.props(styles.section)}>
          <h2 {...stylex.props(styles.sectionTitle)}>Confirm signup</h2>
          <iframe
            title="Confirm signup email"
            srcDoc={confirmHtml}
            {...stylex.props(styles.iframe, styles.confirm)}
          />
        </section>
        <section {...stylex.props(styles.section)}>
          <h2 {...stylex.props(styles.sectionTitle)}>Reset password</h2>
          <iframe
            title="Reset password email"
            srcDoc={resetHtml}
            {...stylex.props(styles.iframe, styles.reset)}
          />
        </section>
      </div>
    </main>
  );
}

export default function EmailPreviewPage() {
  return (
    <Suspense fallback={<PreloadScreen label="Loading email preview" />}>
      <EmailPreviewContent />
    </Suspense>
  );
}
