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
import {
  FinishOnboardingButton,
  JobsOnboardingForm,
  PersonOnboardingForm,
  SkipOnboardingButton,
} from "@/components/onboarding/onboarding-forms";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { requireUser } from "@/lib/auth";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import {
  isJobsStepComplete,
  isPersonStepComplete,
  nextOnboardingStep,
} from "@/lib/onboarding/profile";
import { getProfile } from "@/server/db/queries";
import { sx } from "@/lib/sx";
import { motion } from "@/styles/motion.stylex";
import { styles as pageStyles } from "@/styles/app/(onboarding)/onboarding/page.stylex";
import { styles } from "@/styles/components/onboarding/onboarding.stylex";

const steps = ["person", "jobs", "resume", "opening"] as const;
type OnboardingStep = (typeof steps)[number];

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

export default function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ step?: string }>;
}) {
  return (
    <Suspense fallback={<OnboardingFallback />}>
      <OnboardingContent searchParams={searchParams} />
    </Suspense>
  );
}

function resolveStep(
  requested: string | undefined,
  fallback: OnboardingStep,
  profileReady: { person: boolean; jobs: boolean; resume: boolean },
): OnboardingStep {
  if (!steps.includes(requested as OnboardingStep)) return fallback;
  const step = requested as OnboardingStep;
  if (step === "jobs" && !profileReady.person) return "person";
  if ((step === "resume" || step === "opening") && !profileReady.jobs) {
    return profileReady.person ? "jobs" : "person";
  }
  if (step === "opening" && !profileReady.resume) return "resume";
  return step;
}

async function OnboardingContent({
  searchParams,
}: {
  searchParams: Promise<{ step?: string }>;
}) {
  const user = await requireUser();
  const { dict } = await getRequestI18n();
  const profile = await getProfile(user.id);
  const hasResume = Boolean(profile.resume?.text);
  const fallback = nextOnboardingStep(profile.onboarding, hasResume);
  const params = await searchParams;
  const step = resolveStep(params.step, fallback, {
    person: isPersonStepComplete(profile.onboarding),
    jobs: isJobsStepComplete(profile.onboarding),
    resume: hasResume,
  });

  const copy = {
    person: {
      kicker: dict.onboarding.personKicker,
      title: dict.onboarding.personTitle,
      lead: dict.onboarding.personLead,
    },
    jobs: {
      kicker: dict.onboarding.jobsKicker,
      title: dict.onboarding.jobsTitle,
      lead: dict.onboarding.jobsLead,
    },
    resume: {
      kicker: dict.onboarding.firstResume,
      title: (
        <>
          {dict.onboarding.saveTitle}
          <br />
          {dict.onboarding.saveBreak}
        </>
      ),
      lead: dict.onboarding.dropOrPaste,
    },
    opening: {
      kicker: dict.onboarding.nextOpening,
      title: (
        <>
          {dict.onboarding.bringTitle} <br />
          {dict.onboarding.bringBreak}
        </>
      ),
      lead: dict.onboarding.ready,
    },
  }[step];

  return (
    <PdfDropScope hint={dict.onboarding.dropHint}>
      <div {...sx("onboarding-home", styles.home)}>
        <a href="#onboarding-panel" {...stylex.props(styles.skipLink)}>
          {dict.nav.skip}
        </a>
        <div {...stylex.props(styles.shell)}>
          <header {...stylex.props(styles.top, motion.enter)}>
            <BrandMark />
            <nav aria-label={dict.onboarding.accountNav} {...stylex.props(styles.topActions)}>
              <OnboardingTourButton />
              <LanguageSwitcher />
              <ThemeToggle />
              <SignOutButton xstyle={pageStyles.signOut} />
            </nav>
          </header>

          <div {...stylex.props(styles.grid)}>
            <section aria-labelledby="onboarding-title">
              <p {...stylex.props(styles.kicker, motion.enter)}>{copy.kicker}</p>
              <h1 id="onboarding-title" {...stylex.props(styles.title, motion.enter, motion.enter2)}>
                {copy.title}
              </h1>
              <p {...stylex.props(styles.lead, motion.enter, motion.enter3)}>{copy.lead}</p>

              <nav aria-label={dict.onboarding.stepsNav}>
                <ol {...stylex.props(styles.steps, motion.enter, motion.enter4)} data-tour="onboarding-steps">
                  {steps.map((item, index) => {
                    const done =
                      (item === "person" && isPersonStepComplete(profile.onboarding)) ||
                      (item === "jobs" && isJobsStepComplete(profile.onboarding)) ||
                      (item === "resume" && hasResume) ||
                      (item === "opening" && Boolean(profile.onboarding.completedAt));
                    const current = item === step;
                    return (
                      <li
                        key={item}
                        aria-current={current ? "step" : undefined}
                        {...stylex.props(
                          styles.step,
                          current && styles.stepCurrent,
                          !current && done && styles.stepDone,
                        )}
                      >
                        <span
                          {...stylex.props(
                            styles.stepIndex,
                            (current || done) && styles.stepIndexActive,
                          )}
                        >
                          {index + 1}
                        </span>
                        <div>
                          <strong {...stylex.props(styles.stepTitle)}>{dict.onboarding.stepTitles[item]}</strong>
                          <small {...stylex.props(styles.stepHint)}>{dict.onboarding.stepHints[item]}</small>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </section>

            <main
              id="onboarding-panel"
              tabIndex={-1}
              aria-labelledby="onboarding-panel-title"
              data-tour="onboarding-panel"
              {...stylex.props(styles.panel, motion.enter, motion.enter3)}
            >
              {step === "person" ? (
                <>
                  <header {...stylex.props(styles.panelHead)}>
                    <h2 id="onboarding-panel-title" {...stylex.props(styles.panelTitle)}>
                      {dict.onboarding.stepTitles.person}
                    </h2>
                    <p {...stylex.props(styles.panelMeta)}>{dict.onboarding.required}</p>
                  </header>
                  <PersonOnboardingForm displayName={profile.displayName} profile={profile.onboarding} />
                </>
              ) : null}
              {step === "jobs" ? (
                <>
                  <header {...stylex.props(styles.panelHead)}>
                    <h2 id="onboarding-panel-title" {...stylex.props(styles.panelTitle)}>
                      {dict.onboarding.stepTitles.jobs}
                    </h2>
                    <p {...stylex.props(styles.panelMeta)}>{dict.onboarding.required}</p>
                  </header>
                  <JobsOnboardingForm profile={profile.onboarding} />
                  <p {...stylex.props(styles.navRow)}>
                    <Link href="/onboarding?step=person" {...stylex.props(styles.textButton)}>
                      {dict.onboarding.back}
                    </Link>
                  </p>
                </>
              ) : null}
              {step === "resume" ? (
                <>
                  <header {...stylex.props(styles.panelHead)}>
                    <h2 id="onboarding-panel-title" {...stylex.props(styles.panelTitle)}>
                      {dict.onboarding.yourResume}
                    </h2>
                    <p {...stylex.props(styles.panelMeta)}>{dict.onboarding.required}</p>
                  </header>
                  <ResumeForm after="onboarding" dropLabel={dict.onboarding.dropHint} />
                  <p {...stylex.props(styles.navRow)}>
                    <Link href="/onboarding?step=jobs" {...stylex.props(styles.textButton)}>
                      {dict.onboarding.back}
                    </Link>
                  </p>
                </>
              ) : null}
              {step === "opening" ? (
                <>
                  <header {...stylex.props(styles.panelHead)}>
                    <h2 id="onboarding-panel-title" {...stylex.props(styles.panelTitle)}>
                      {dict.onboarding.savedResume}
                    </h2>
                    <p {...stylex.props(styles.panelMeta)}>{profile.resume?.filename}</p>
                  </header>
                  <MatchForm
                    hasResume
                    resumes={profile.resumes.map((item) => ({ id: item.id, label: item.label }))}
                    activeResumeId={profile.resume?.id}
                  />
                  <div {...stylex.props(styles.navRow)}>
                    <FinishOnboardingButton />
                    <Link href="/onboarding?step=jobs" {...stylex.props(styles.textButton)}>
                      {dict.onboarding.back}
                    </Link>
                  </div>
                </>
              ) : null}
              <div {...stylex.props(styles.skip)} data-tour="onboarding-skip">
                <SkipOnboardingButton />
              </div>
            </main>
          </div>
        </div>
      </div>
      <OnboardingTour />
    </PdfDropScope>
  );
}
