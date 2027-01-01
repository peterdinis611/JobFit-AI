"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { DriveStep, Driver } from "driver.js";
import {
  FULL_TOUR_EVENT,
  LANDING_TOUR_EVENT,
  LANDING_TOUR_KEY,
  ONBOARDING_TOUR_EVENT,
  ONBOARDING_TOUR_KEY,
  PAGE_TOUR_EVENT,
  WORKSPACE_TOUR_EVENT,
  clearFullTourChapter,
  consumeTourPending,
  fullTourChapterForPath,
  hasCompletedTour,
  hasTourPending,
  isTourTargetVisible,
  landingTourSteps,
  markFullTourChapter,
  markTourComplete,
  onboardingTourSteps,
  readFullTourChapter,
  tourSpecForPath,
  visibleTourSteps,
  type FullTourChapter,
  type TourStepDef,
} from "@/lib/workspace-tour";
import { Button } from "@/components/ui/button";
import { Map } from "@/components/icons";
import { applyTourCopy } from "@/lib/i18n/labels";
import { useI18n } from "@/lib/i18n/provider";
import type { Dictionary } from "@/lib/i18n/dictionary";
import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  tourButton: {
    height: "2.25rem",
    gap: "0.5rem",
    paddingInline: "0.5rem",
    color: color.mutedForeground,
  },
  tourLabel: {
    display: {
      default: "none",
      "@media (min-width: 640px)": "inline",
    },
  },
  landingTour: {
    height: "2.75rem",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    paddingInline: "0.75rem",
    color: color.foreground,
  },
  onboardingTour: {
    height: "2.5rem",
    paddingInline: "0.75rem",
  },
});

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function overlayColor() {
  return document.documentElement.classList.contains("dark") ? "#100e0c" : "#1a1814";
}

function localizedSteps(steps: TourStepDef[], dict: Dictionary) {
  return applyTourCopy(steps, dict.tours) as TourStepDef[];
}

function toDriveSteps(steps: TourStepDef[]): DriveStep[] {
  return steps.map((step) => ({
    element: step.element,
    popover: {
      title: step.title,
      description: step.description,
      side: step.side,
      popoverClass: "jobfit-tour",
    },
  }));
}

async function waitForSelector(selector: string, timeoutMs = 8000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (isTourTargetVisible(selector) || document.querySelector(selector)) return;
    await new Promise((resolve) => window.setTimeout(resolve, 80));
  }
}

async function startTour({
  steps,
  storageKey,
  driverRef,
  dict,
  doneBtnText,
  nextPath,
  nextChapter,
  router,
}: {
  steps: TourStepDef[];
  storageKey: string;
  driverRef: { current: Driver | null };
  dict: Dictionary;
  doneBtnText?: string;
  nextPath?: string;
  nextChapter?: FullTourChapter;
  router?: ReturnType<typeof useRouter>;
}) {
  const visible = visibleTourSteps(steps);
  if (visible.length === 0) return;

  const { driver } = await import("driver.js");
  driverRef.current?.destroy();
  const continues = Boolean(nextPath && router);
  const tour = driver({
    animate: !prefersReducedMotion(),
    duration: 280,
    overlayColor: overlayColor(),
    overlayOpacity: 0.64,
    stagePadding: 10,
    stageRadius: 16,
    smoothScroll: true,
    allowClose: true,
    skipMissingElement: true,
    showProgress: true,
    progressText: dict.tourUi.progress,
    nextBtnText: dict.tourUi.next,
    prevBtnText: dict.tourUi.prev,
    doneBtnText: continues ? doneBtnText ?? dict.tourUi.continue : dict.tourUi.done,
    popoverClass: "jobfit-tour",
    disableActiveInteraction: true,
    steps: toDriveSteps(visible),
    onNextClick: (_element, _step, opts) => {
      if (continues && opts.driver.isLastStep() && nextPath && router) {
        if (nextChapter) markFullTourChapter(nextChapter);
        else clearFullTourChapter();
        markTourComplete(storageKey);
        opts.driver.destroy();
        router.push(nextPath);
        return;
      }
      opts.driver.moveNext();
    },
    onDestroyed: (_element, _step, opts) => {
      if (opts.reason && opts.reason !== "api" && opts.reason !== "replaced") {
        markTourComplete(storageKey);
        clearFullTourChapter();
      }
      driverRef.current = null;
    },
  });
  driverRef.current = tour;
  tour.drive();
}

export function WorkspaceTour() {
  const { dict } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const driverRef = useRef<Driver | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function startCurrent(force: boolean, full: boolean) {
      const spec = tourSpecForPath(pathname);
      if (!spec) return;

      const chapter = fullTourChapterForPath(pathname);
      const pendingChapter = readFullTourChapter();
      const runningFull = Boolean(full || (chapter && pendingChapter === chapter.id));
      const pending = hasTourPending();

      if (!runningFull && !force && !pending && hasCompletedTour(spec.key)) return;

      await waitForSelector(spec.waitFor);
      if (cancelled) return;
      if (pending) consumeTourPending();

      if (runningFull && chapter) {
        markFullTourChapter(chapter.id);
        await startTour({
          steps: localizedSteps(chapter.steps, dict),
          storageKey: chapter.key,
          driverRef,
          dict,
          doneBtnText: chapter.nextPath === "/dashboard" ? dict.tourUi.backDashboard : dict.tourUi.continue,
          nextPath: chapter.nextPath,
          nextChapter: chapter.nextChapter,
          router,
        });
        return;
      }

      await startTour({
        steps: localizedSteps(spec.steps, dict),
        storageKey: spec.key,
        driverRef,
        dict,
      });
    }

    function onReplay() {
      void startCurrent(true, false);
    }

    function onFull() {
      if (pathname !== "/dashboard") {
        markFullTourChapter("dashboard");
        router.push("/dashboard");
        return;
      }
      markFullTourChapter("dashboard");
      void startCurrent(true, true);
    }

    window.addEventListener(WORKSPACE_TOUR_EVENT, onReplay);
    window.addEventListener(PAGE_TOUR_EVENT, onReplay);
    window.addEventListener(FULL_TOUR_EVENT, onFull);
    void startCurrent(false, false);

    return () => {
      cancelled = true;
      window.removeEventListener(WORKSPACE_TOUR_EVENT, onReplay);
      window.removeEventListener(PAGE_TOUR_EVENT, onReplay);
      window.removeEventListener(FULL_TOUR_EVENT, onFull);
      driverRef.current?.destroy();
      driverRef.current = null;
    };
  }, [pathname, router, dict]);

  return null;
}

export function LandingTour() {
  const { dict } = useI18n();
  const driverRef = useRef<Driver | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function maybeStart(force: boolean) {
      if (!force && hasCompletedTour(LANDING_TOUR_KEY)) return;
      await waitForSelector("[data-tour='landing-hero']");
      if (cancelled) return;
      await startTour({
        steps: localizedSteps(landingTourSteps, dict),
        storageKey: LANDING_TOUR_KEY,
        driverRef,
        dict,
      });
    }

    function onReplay() {
      void maybeStart(true);
    }

    window.addEventListener(LANDING_TOUR_EVENT, onReplay);
    void maybeStart(false);

    return () => {
      cancelled = true;
      window.removeEventListener(LANDING_TOUR_EVENT, onReplay);
      driverRef.current?.destroy();
      driverRef.current = null;
    };
  }, [dict]);

  return null;
}

export function OnboardingTour() {
  const { dict } = useI18n();
  const driverRef = useRef<Driver | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function maybeStart(force: boolean) {
      if (!force && hasCompletedTour(ONBOARDING_TOUR_KEY)) return;
      await waitForSelector("[data-tour='onboarding-panel']");
      if (cancelled) return;
      await startTour({
        steps: localizedSteps(onboardingTourSteps, dict),
        storageKey: ONBOARDING_TOUR_KEY,
        driverRef,
        dict,
      });
    }

    function onReplay() {
      void maybeStart(true);
    }

    window.addEventListener(ONBOARDING_TOUR_EVENT, onReplay);
    void maybeStart(false);

    return () => {
      cancelled = true;
      window.removeEventListener(ONBOARDING_TOUR_EVENT, onReplay);
      driverRef.current?.destroy();
      driverRef.current = null;
    };
  }, [dict]);

  return null;
}

export function TourButton({ className }: { className?: string }) {
  const { dict } = useI18n();
  const pathname = usePathname();
  const onDashboard = pathname === "/dashboard";

  return (
    <Button
      type="button"
      variant="ghost"
      className={className}
      xstyle={className === undefined ? styles.tourButton : undefined}
      onClick={() => {
        window.dispatchEvent(new Event(onDashboard ? FULL_TOUR_EVENT : PAGE_TOUR_EVENT));
      }}
      aria-label={onDashboard ? dict.tourUi.walkWorkspace : dict.tourUi.describePage}
    >
      <Map />
      <span {...stylex.props(styles.tourLabel)}>{dict.common.tour}</span>
    </Button>
  );
}

export function LandingTourButton() {
  const { dict } = useI18n();
  return (
    <Button
      type="button"
      variant="ghost"
      xstyle={styles.landingTour}
      onClick={() => {
        window.dispatchEvent(new Event(LANDING_TOUR_EVENT));
      }}
      aria-label={dict.landing.describe}
    >
      <Map />
      <span {...stylex.props(styles.tourLabel)}>{dict.common.tour}</span>
    </Button>
  );
}

export function OnboardingTourButton() {
  const { dict } = useI18n();
  return (
    <Button
      type="button"
      variant="ghost"
      xstyle={styles.onboardingTour}
      onClick={() => {
        window.dispatchEvent(new Event(ONBOARDING_TOUR_EVENT));
      }}
    >
      {dict.common.tour}
    </Button>
  );
}
