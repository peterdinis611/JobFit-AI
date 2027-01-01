import type { Metadata } from "next";
import { LegalPage } from "@/components/landing/legal-page";
import { publicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = publicPageMetadata({
  title: "Privacy",
  description: "How jobfitAI stores a resume, job text, and analysis for the signed-in account.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage kicker="Privacy" title="What this workspace keeps">
      <p>
        jobfitAI stores a resume, job text, scores, notes, and application dates for the signed-in
        account. Other accounts cannot read that workspace.
      </p>
      <p>
        Resume PDFs stay in a private storage bucket under that account. Pasted resume text is stored
        with the same workspace. Analyses keep the compared texts until you remove the sources or
        delete the result.
      </p>
      <p>
        Job import fetches a public posting from an allowed board. The saved opening stays private.
        The public pages do not receive your resume or job text.
      </p>
      <p>
        To request a copy, a correction, or deletion, sign in and use Settings to delete the
        workspace, or remove a resume or analysis from those pages.
      </p>
    </LegalPage>
  );
}
