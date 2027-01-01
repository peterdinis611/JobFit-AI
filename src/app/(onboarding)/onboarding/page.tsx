import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/brand/brand-mark";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { MatchForm } from "@/components/forms/match-form";
import { PdfDropScope } from "@/components/forms/pdf-drop-scope";
import { ResumeForm } from "@/components/forms/resume-form";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { OnboardingTour, OnboardingTourButton } from "@/components/app/product-tour";
import { OnboardingFallback } from "@/components/onboarding/onboarding-fallback";
import { requireUser } from "@/lib/auth";
import { getProfile } from "@/server/db/queries";

export const metadata: Metadata = {
  title: "Onboarding",
  description: "Save a resume, then check the first job opening.",
  robots: {
    index: false,
    follow: false,
  },
};

const styles = stylex.create({
  signOut: {
    height: "2.5rem",
    paddingInline: "0.75rem",
  },
});

export default function OnboardingPage() {
  return (
    <Suspense fallback={<OnboardingFallback />}>
      <OnboardingContent />
    </Suspense>
  );
}

async function OnboardingContent() {
  const user = await requireUser();
  const profile = await getProfile(user.id);
  const hasResume = Boolean(profile.resume?.text);

  return (
    <PdfDropScope hint="Drop a PDF to save your resume">
      <div className="onboarding-home">
        <div className="onboarding-shell">
          <header className="onboarding-top landing-enter">
            <BrandMark />
            <div className="onboarding-top-actions">
              <OnboardingTourButton />
              <ThemeToggle />
              <SignOutButton xstyle={styles.signOut} />
            </div>
          </header>

          <div className="onboarding-grid">
            <section className="onboarding-copy">
              <p className="onboarding-kicker landing-enter">
                {hasResume ? "Next, the opening" : "First, the resume"}
              </p>
              <h1 className="landing-enter landing-enter-2">
                {hasResume ? (
                  <>
                    Bring the first{" "}
                    <br />
                    opening.
                  </>
                ) : (
                  <>
                    Save the resume
                    <br />
                    before the first opening.
                  </>
                )}
              </h1>
              <p className="onboarding-lead landing-enter landing-enter-3">
                {hasResume
                  ? "The file is ready. Import a job link or paste the opening, then read the fit."
                  : "Drop a PDF or paste the resume text. The next comparison starts from this resume."}
              </p>

              <ol className="onboarding-steps landing-enter landing-enter-4" data-tour="onboarding-steps">
                <li className={hasResume ? "is-done" : "is-current"}>
                  <span>1</span>
                  <div>
                    <strong>Save the resume</strong>
                    <small>Upload a PDF or paste the text.</small>
                  </div>
                </li>
                <li className={hasResume ? "is-current" : ""}>
                  <span>2</span>
                  <div>
                    <strong>Check the first opening</strong>
                    <small>Score, gaps, edits, and a cover letter.</small>
                  </div>
                </li>
              </ol>
            </section>

            <section className="onboarding-panel landing-enter landing-enter-3" data-tour="onboarding-panel">
              {hasResume ? (
                <>
                  <header>
                    <p>Saved resume</p>
                    <span>{profile.resume?.filename}</span>
                  </header>
                  <MatchForm
                    hasResume
                    resumes={profile.resumes.map((item) => ({ id: item.id, label: item.label }))}
                    activeResumeId={profile.resume?.id}
                  />
                </>
              ) : (
                <>
                  <header>
                    <p>Your resume</p>
                    <span>Required</span>
                  </header>
                  <ResumeForm after="onboarding" dropLabel="Drop a PDF to save your resume" />
                </>
              )}
              <p className="onboarding-skip" data-tour="onboarding-skip">
                <Link href="/dashboard" prefetch={true}>
                  Skip for now
                </Link>
              </p>
            </section>
          </div>
        </div>
      </div>
      <OnboardingTour />
    </PdfDropScope>
  );
}
