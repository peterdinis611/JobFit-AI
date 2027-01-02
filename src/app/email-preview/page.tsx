import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PreloadScreen } from "@/components/app/preload-status";
import { connection } from "next/server";
import { renderEmailPreview } from "@/lib/email-preview";
import { styles } from "@/styles/app/email-preview/page.stylex";

export const metadata: Metadata = {
  title: "Email preview",
  robots: {
    index: false,
    follow: false,
  },
};

async function EmailPreviewContent() {
  await connection();
  const confirmHtml = await renderEmailPreview("confirm-signup.html");
  const forgotHtml = await renderEmailPreview("forgot-password.html");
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
          <h2 {...stylex.props(styles.sectionTitle)}>Forgot password</h2>
          <iframe
            title="Forgot password email"
            srcDoc={forgotHtml}
            {...stylex.props(styles.iframe, styles.reset)}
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
