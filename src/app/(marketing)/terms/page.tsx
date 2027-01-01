import type { Metadata } from "next";
import { LegalPage } from "@/components/landing/legal-page";
import { publicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = publicPageMetadata({
  title: "Terms",
  description: "Terms for using jobfitAI to compare a resume with a job opening.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage kicker="Terms" title="Using jobfitAI">
      <p>
        jobfitAI compares a resume you save with a job opening you import or paste. The score, gaps,
        edits, and cover letter are working notes for that opening. They are not a hiring decision.
      </p>
      <p>
        You keep responsibility for what you send to an employer. Do not upload someone else&apos;s
        resume or a job page you are not allowed to copy.
      </p>
      <p>
        Job import accepts HTTPS links from the allowed boards. If a board blocks the page, paste the
        opening instead. The service can refuse a link that is not a public job posting.
      </p>
      <p>
        An account can be deleted from Settings. That removes the saved resume, files, and analyses
        for that workspace.
      </p>
    </LegalPage>
  );
}
