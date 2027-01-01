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
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { requireUser } from "@/lib/auth";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { getProfile } from "@/server/db/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getRequestI18n();
  return {
    title: dict.onboarding.title,
    description: dict.onboarding.description,
    robots: {
      index: false,
      follow: false,
    },
  };
}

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
  const { dict } = await getRequestI18n();
  const profile = await getProfile(user.id);
  const hasResume = Boolean(profile.resume?.text);

  return (
    <PdfDropScope hint={dict.onboarding.dropHint}>
      <div className="onboarding-home">
        <div className="onboarding-shell">
          <header className="onboarding-top landing-enter">
            <BrandMark />
            <div className="onboarding-top-actions">
              <OnboardingTourButton />
              <LanguageSwitcher />
              <ThemeToggle />
              <SignOutButton xstyle={styles.signOut} />
            </div>
          </header>

          <div className="onboarding-grid">
            <section className="onboarding-copy">
              <p className="onboarding-kicker landing-enter">
                {hasResume ? dict.onboarding.nextOpening : dict.onboarding.firstResume}
              </p>
              <h1 className="landing-enter landing-enter-2">
                {hasResume ? (
                  <>
                    {dict.onboarding.bringTitle}{" "}
                    <br />
                    {dict.onboarding.bringBreak}
                  </>
                ) : (
                  <>
                    {dict.onboarding.saveTitle}
                    <br />
                    {dict.onboarding.saveBreak}
                  </>
                )}
              </h1>
              <p className="onboarding-lead landing-enter landing-enter-3">
                {hasResume ? dict.onboarding.ready : dict.onboarding.dropOrPaste}
              </p>

              <ol className="onboarding-steps landing-enter landing-enter-4" data-tour="onboarding-steps">
                <li className={hasResume ? "is-done" : "is-current"}>
                  <span>1</span>
                  <div>
                    <strong>{dict.onboarding.saveResume}</strong>
                    <small>{dict.onboarding.saveHint}</small>
                  </div>
                </li>
                <li className={hasResume ? "is-current" : ""}>
                  <span>2</span>
                  <div>
                    <strong>{dict.onboarding.checkFirst}</strong>
                    <small>{dict.onboarding.checkHint}</small>
                  </div>
                </li>
              </ol>
            </section>

            <section className="onboarding-panel landing-enter landing-enter-3" data-tour="onboarding-panel">
              {hasResume ? (
                <>
                  <header>
                    <p>{dict.onboarding.savedResume}</p>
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
                    <p>{dict.onboarding.yourResume}</p>
                    <span>{dict.onboarding.required}</span>
                  </header>
                  <ResumeForm after="onboarding" dropLabel={dict.onboarding.dropHint} />
                </>
              )}
              <p className="onboarding-skip" data-tour="onboarding-skip">
                <Link href="/dashboard" prefetch={true}>
                  {dict.onboarding.skip}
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
