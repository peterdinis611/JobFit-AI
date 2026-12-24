import type { Metadata } from "next";
import { Suspense } from "react";
import { PreloadScreen } from "@/components/app/preload-status";
import { connection } from "next/server";
import { renderEmailPreview } from "@/lib/email-preview";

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
  const resetHtml = await renderEmailPreview("reset-password.html");

  return (
    <main className="min-h-svh bg-background px-4 py-8 text-foreground">
      <div className="mx-auto grid max-w-5xl gap-8">
        <header>
          <p className="text-sm text-muted-foreground">Local preview</p>
          <h1 className="mt-1 text-3xl tracking-[-0.04em]">Auth email templates</h1>
        </header>
        <section className="grid gap-3">
          <h2 className="text-lg tracking-[-0.03em]">Confirm signup</h2>
          <iframe
            title="Confirm signup email"
            srcDoc={confirmHtml}
            className="h-[820px] w-full rounded-2xl border border-border bg-white"
          />
        </section>
        <section className="grid gap-3">
          <h2 className="text-lg tracking-[-0.03em]">Reset password</h2>
          <iframe
            title="Reset password email"
            srcDoc={resetHtml}
            className="h-[680px] w-full rounded-2xl border border-border bg-white"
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
